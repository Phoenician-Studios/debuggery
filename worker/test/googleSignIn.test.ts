import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { savedProgressSchema } from '../../shared/progress.ts';
import worker from '../src/index.ts';
import { startSession } from '../src/sessions.ts';

const site = 'https://debuggery.test';
/** Longer than a JavaScript number can hold, like the real ones. */
const googleId = '110169484474386276334';

const call = (path: string, init: RequestInit = {}) =>
  exports.default.fetch(new Request(`${site}${path}`, { redirect: 'manual', ...init }));

const post = (path: string, headers: Record<string, string> = {}, body?: BodyInit) =>
  call(path, { method: 'POST', headers: { Origin: site, ...headers }, ...(body && { body }) });

function cookieFrom(response: Response, name: string): string {
  const cookie = response.headers.getSetCookie().find((text) => text.startsWith(`${name}=`));
  return cookie?.split(';')[0]?.slice(name.length + 1) ?? '';
}

async function beginSignIn(page?: string) {
  const response = await post('/api/sign-in/google', {}, page && new URLSearchParams({ page }));
  const address = new URL(response.headers.get('Location') ?? '');
  return {
    response,
    address,
    cookie: cookieFrom(response, '__Host-sign-in'),
    state: address.searchParams.get('state') ?? '',
  };
}

const comeBack = (query: Record<string, string>, cookie: string) =>
  call(`/api/sign-in/google/callback?${new URLSearchParams(query)}`, {
    headers: { Cookie: `__Host-sign-in=${cookie}` },
  });

async function signIn(): Promise<string> {
  const { cookie, state } = await beginSignIn();
  return cookieFrom(await comeBack({ code: 'good-code', state }, cookie), '__Host-session');
}

const session = (token: string) => ({ Cookie: `__Host-session=${token}` });

const count = (table: string) =>
  env.DB.prepare(`SELECT COUNT(*) AS total FROM ${table}`).first<number>('total');

let google: ReturnType<typeof vi.fn<typeof fetch>>;
let profile: Record<string, unknown>;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  await env.DB.prepare('DELETE FROM players').run();
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  profile = {
    sub: googleId,
    given_name: 'Mira',
    name: 'Mira Example',
    picture: 'https://x.test/p',
  };
  google = vi.fn<typeof fetch>(async (input) =>
    String(input).startsWith('https://openidconnect.googleapis.com/')
      ? Response.json(profile)
      : Response.json({ access_token: 'google-token', id_token: 'unused', token_type: 'Bearer' }),
  );
  vi.stubGlobal('fetch', google);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('starting to sign in with Google', () => {
  it('asks for the basic profile and no email address', async () => {
    const { response, address } = await beginSignIn();

    expect(response.status).toBe(303);
    expect(address.origin + address.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth');
    expect(Object.fromEntries(address.searchParams)).toEqual({
      client_id: 'google-client',
      redirect_uri: `${site}/api/sign-in/google/callback`,
      response_type: 'code',
      scope: 'openid profile',
      prompt: 'select_account',
      state: expect.any(String),
      code_challenge: expect.any(String),
      code_challenge_method: 'S256',
    });
  });

  it('refuses a form on another site', async () => {
    const response = await post('/api/sign-in/google', { Origin: 'https://elsewhere.test' });
    expect(response.status).toBe(403);
  });

  it('goes back to the site when Google isn’t set up', async () => {
    const response = await worker.fetch(
      new Request(`${site}/api/sign-in/google`, { method: 'POST', headers: { Origin: site } }),
      { ...env, GOOGLE_CLIENT_ID: '' },
    );
    expect(response.headers.get('Location')).toBe('/?sign-in=failed#/progress');
  });
});

describe('coming back from Google', () => {
  it('signs the player in and stores only their id and first name', async () => {
    const token = await signIn();

    const { player } = await (
      await call('/api/session', { headers: session(token) })
    ).json<{
      player: unknown;
    }>();
    expect(player).toEqual({
      id: expect.any(Number),
      username: 'Mira',
      chosenName: null,
      avatar: 'planet',
      provider: 'google',
      signedUpAt: expect.any(String),
      standing: 'active',
    });
    const { results } = await env.DB.prepare('SELECT * FROM players').all();
    expect(results).toEqual([
      {
        github_id: expect.any(Number),
        google_id: googleId,
        username: 'Mira',
        chosen_name: null,
        avatar: null,
        last_reset_id: expect.any(String),
        signed_up_at: expect.any(String),
        last_played_at: expect.any(String),
        standing: 'active',
        standing_since: null,
        standing_set_by: null,
      },
    ]);
  });

  it('gives the player an id that no GitHub account can have', async () => {
    await signIn();
    const id = await env.DB.prepare('SELECT github_id AS id FROM players').first<number>('id');

    expect(id).toBeLessThan(0);
    expect(Number.isSafeInteger(id)).toBe(true);
  });

  it('proves to Google that the same browser started the sign-in', async () => {
    const { cookie, state } = await beginSignIn();
    await comeBack({ code: 'good-code', state }, cookie);

    const [, exchange] = google.mock.calls[0] ?? [];
    expect(Object.fromEntries(new URLSearchParams(String(exchange?.body)))).toEqual({
      grant_type: 'authorization_code',
      client_id: 'google-client',
      client_secret: 'google-secret',
      redirect_uri: `${site}/api/sign-in/google/callback`,
      code: 'good-code',
      code_verifier: cookie.split('.')[1],
    });
  });

  it.each([
    ['their whole name when Google has no first name', { name: 'Mira Example' }, 'Mira Example'],
    ['a stand-in when Google has no name', {}, 'Google player'],
  ])('shows %s', async (_, names, username) => {
    profile = { sub: googleId, ...names };
    const token = await signIn();
    expect(await (await call('/api/session', { headers: session(token) })).json()).toMatchObject({
      player: { username },
    });
  });

  it('knows a returning player by id, even with a new name', async () => {
    const first = await signIn();
    profile['given_name'] = 'Mira-Lou';
    const second = await signIn();

    const [before, after] = await Promise.all(
      [first, second].map(async (token) =>
        (await call('/api/session', { headers: session(token) })).json(),
      ),
    );
    // Both sessions belong to the same account, so both show the new name.
    expect(after).toEqual(before);
    expect(after).toMatchObject({ player: { username: 'Mira-Lou' } });
    expect(await count('players')).toBe(1);
  });

  it('keeps Google players apart from each other and from GitHub players', async () => {
    await startSession(env.DB, { provider: 'github', id: 42, username: 'mira-dev' }, new Date());
    await signIn();
    profile['sub'] = '110169484474386276335';
    await signIn();

    expect(await count('players')).toBe(3);
    const rows = await env.DB.prepare('SELECT COUNT(DISTINCT github_id) AS n FROM sessions').first(
      'n',
    );
    expect(rows).toBe(3);
  });

  it('brings the player back to the lesson they were reading', async () => {
    const { cookie, state } = await beginSignIn('/lessons/java-arrays');
    const response = await comeBack({ code: 'good-code', state }, cookie);
    expect(response.headers.get('Location')).toBe('/lessons/java-arrays');
  });

  it('refuses a forged answer without asking Google about it', async () => {
    const { cookie } = await beginSignIn();
    const response = await comeBack({ code: 'planted', state: 'made-up' }, cookie);

    expect(response.headers.get('Location')).toBe('/?sign-in=failed#/progress');
    expect(google).not.toHaveBeenCalled();
    expect(await count('sessions')).toBe(0);
  });

  it('says nothing when the player cancels', async () => {
    const { cookie, state } = await beginSignIn();
    const response = await comeBack({ error: 'access_denied', state }, cookie);
    expect(response.headers.get('Location')).toBe('/#/progress');
  });

  it.each([
    ['refuses the code', async () => Response.json({ error: 'invalid_grant' }, { status: 400 })],
    ['cannot be reached', async () => Promise.reject(new Error('network'))],
    ['sends something unexpected', async () => Response.json({ hello: 'there' })],
    [
      'keeps the profile back',
      async (input: RequestInfo | URL) =>
        String(input).includes('userinfo')
          ? new Response('', { status: 401 })
          : Response.json({ access_token: 'google-token' }),
    ],
  ])('brings the player back to the site when Google %s', async (_, answer) => {
    const { cookie, state } = await beginSignIn();
    google.mockImplementation(answer);
    const response = await comeBack({ code: 'secret-code', state }, cookie);

    expect(response.headers.get('Location')).toBe('/?sign-in=failed#/progress');
    expect(await count('sessions')).toBe(0);
    expect(errors).toHaveBeenCalledOnce();
    expect(JSON.stringify(errors.mock.calls)).not.toContain('secret-code');
  });
});

describe('a Google player’s account', () => {
  it('saves progress, and deletes everything with the account', async () => {
    const token = await signIn();
    vi.unstubAllGlobals();
    await env.DB.exec("INSERT INTO best_scores SELECT github_id, 'a-level', 90 FROM players");
    const resetId = crypto.randomUUID();
    const reset = await post('/api/progress/reset', session(token), JSON.stringify({ resetId }));
    // The browser checks the answer with this schema, so the made-up id has to pass it.
    expect(savedProgressSchema.parse(await reset.json())).toMatchObject({
      lastResetId: resetId,
      bestScores: {},
    });

    expect((await post('/api/account/delete', session(token))).status).toBe(204);
    for (const table of ['players', 'sessions', 'resets']) expect(await count(table)).toBe(0);
  });
});
