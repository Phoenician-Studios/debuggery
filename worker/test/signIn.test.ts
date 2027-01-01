import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';

const site = 'https://debuggery.test';
const day = 24 * 60 * 60 * 1000;

const call = (path: string, init: RequestInit = {}) =>
  exports.default.fetch(new Request(`${site}${path}`, { redirect: 'manual', ...init }));

/** The cookies a response sets, by name. A cleared cookie comes back as an empty string. */
function cookiesFrom(response: Response): Record<string, string> {
  const pairs = response.headers.getSetCookie().map((cookie) => {
    const [, name = '', value = ''] = /^([^=]*)=([^;]*)/.exec(cookie) ?? [];
    return [name, value];
  });
  return Object.fromEntries(pairs);
}

const cookieHeader = (name: string, value: string) => ({ Cookie: `${name}=${value}` });

const post = (path: string, headers: Record<string, string> = {}, body?: BodyInit) =>
  call(path, { method: 'POST', headers: { Origin: site, ...headers }, ...(body && { body }) });

/** Presses a button in the sign-in dialog, which sends along the address of the page it's on. */
async function beginSignIn(page?: string) {
  const response = await post('/api/sign-in', {}, page && new URLSearchParams({ page }));
  const cookie = cookiesFrom(response)['__Host-sign-in'] ?? '';
  const github = new URL(response.headers.get('Location') ?? '');
  return { response, cookie, github, state: github.searchParams.get('state') ?? '' };
}

const comeBack = (query: Record<string, string>, cookie: string) =>
  call(`/api/sign-in/callback?${new URLSearchParams(query)}`, {
    headers: cookieHeader('__Host-sign-in', cookie),
  });

async function signIn(): Promise<string> {
  const { cookie, state } = await beginSignIn();
  const response = await comeBack({ code: 'good-code', state }, cookie);
  return cookiesFrom(response)['__Host-session'] ?? '';
}

const sessionFor = (token: string) =>
  call('/api/session', { headers: cookieHeader('__Host-session', token) });

const countSessions = () =>
  env.DB.prepare('SELECT COUNT(*) AS total FROM sessions').first<number>('total');

let github: ReturnType<typeof vi.fn<typeof fetch>>;
let profile: { id: number; login: string };
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions'),
    env.DB.prepare('DELETE FROM players'),
  ]);
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  profile = { id: 42, login: 'mira-dev' };
  github = vi.fn<typeof fetch>(async (input) =>
    String(input).startsWith('https://api.github.com/')
      ? Response.json({ ...profile, email: 'mira@example.com' })
      : Response.json({ access_token: 'github-token', scope: '', token_type: 'bearer' }),
  );
  vi.stubGlobal('fetch', github);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('starting to sign in', () => {
  it('sends the player to GitHub without asking for any access', async () => {
    const { response, github } = await beginSignIn();

    expect(response.status).toBe(303);
    expect(github.origin + github.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(github.searchParams.has('scope')).toBe(false);
    expect(github.searchParams.get('redirect_uri')).toBe(`${site}/api/sign-in/callback`);
    expect(github.searchParams.get('code_challenge_method')).toBe('S256');
  });

  it('keeps the sign-in cookie away from scripts and other addresses', async () => {
    const { response } = await beginSignIn();

    expect(response.headers.get('Set-Cookie')).toMatch(
      /^__Host-sign-in=\S+; Path=\/; Max-Age=600; HttpOnly; Secure; SameSite=Lax$/,
    );
  });

  it.each([{ Origin: 'https://elsewhere.test' }, {}])(
    'refuses a form on another site (%o)',
    async (headers) => {
      const response = await call('/api/sign-in', { method: 'POST', headers });

      expect(response.status).toBe(403);
      expect(response.headers.has('Set-Cookie')).toBe(false);
    },
  );
});

describe('coming back from GitHub', () => {
  it('signs the player in and stores only their id and username', async () => {
    const token = await signIn();

    expect(await (await sessionFor(token)).json()).toEqual({
      signInWith: ['github', 'google'],
      needsAccount: false,
      player: {
        id: 42,
        username: 'mira-dev',
        chosenName: null,
        avatar: 'planet',
        provider: 'github',
        signedUpAt: expect.any(String),
        standing: 'active',
      },
    });
    const { results } = await env.DB.prepare('SELECT * FROM players').all();
    expect(results).toEqual([
      {
        github_id: 42,
        google_id: null,
        username: 'mira-dev',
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

  it('proves to GitHub that the same browser started the sign-in', async () => {
    const { cookie, state } = await beginSignIn();
    await comeBack({ code: 'good-code', state }, cookie);

    const [, exchange] = github.mock.calls[0] ?? [];
    expect(JSON.parse(String(exchange?.body))).toMatchObject({
      code: 'good-code',
      code_verifier: cookie.split('.')[1],
    });
  });

  it('keeps a hash of the session token, never the token', async () => {
    const token = await signIn();

    const { results } = await env.DB.prepare('SELECT * FROM sessions').all();
    expect(results).toHaveLength(1);
    expect(JSON.stringify(results)).not.toContain(token);
  });

  it('knows a returning player by id, even with a new username', async () => {
    await signIn();
    profile.login = 'mira-renamed';
    const token = await signIn();

    expect(await (await sessionFor(token)).json()).toMatchObject({
      player: { username: 'mira-renamed' },
    });
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM players').first('n')).toBe(1);
  });

  it.each([
    ['the lesson they were reading', '/lessons/java-arrays', '/lessons/java-arrays'],
    ['the list they had filtered', '/#/bugs?language=java', '/#/bugs?language=java'],
    ['the list they had searched', '/#/bugs?q=Promise.all.then', '/#/bugs?q=Promise.all.then'],
    ['Continue, from the landing page', '/#/', '/#/continue'],
    ['Continue, from the landing page without its hash', '/', '/#/continue'],
    ['Progress when the form names no page', undefined, '/#/progress'],
    ['Progress instead of another site', '//elsewhere.example', '/#/progress'],
  ])('brings the player to %s', async (_, page, address) => {
    const { cookie, state } = await beginSignIn(page);
    const response = await comeBack({ code: 'good-code', state }, cookie);
    expect(response.headers.get('Location')).toBe(address);
  });

  it('checks the address again, because a cookie can be changed', async () => {
    const { cookie, state } = await beginSignIn('/lessons/java-arrays');
    const changed = cookie.replace('/lessons/java-arrays', '//elsewhere');
    expect(changed).not.toBe(cookie);
    const response = await comeBack({ code: 'good-code', state }, changed);
    expect(response.headers.get('Location')).toBe('/#/progress');
  });

  it('refuses a forged answer without asking GitHub about it', async () => {
    const { cookie, state } = await beginSignIn();

    for (const response of [
      await comeBack({ code: 'planted', state: 'made-up' }, cookie),
      await comeBack({ code: 'planted' }, cookie),
      await comeBack({ code: 'planted', state }, ''),
      await comeBack({ code: 'planted', state: '' }, '.'),
    ]) {
      expect(response.headers.get('Location')).toBe('/?sign-in=failed#/progress');
      expect(cookiesFrom(response)).not.toHaveProperty('__Host-session');
    }
    expect(github).not.toHaveBeenCalled();
    expect(await countSessions()).toBe(0);
  });

  it('spends the sign-in cookie, so the same answer cannot be used twice', async () => {
    const { cookie, state } = await beginSignIn();
    const first = await comeBack({ code: 'good-code', state }, cookie);
    const leftOver = cookiesFrom(first)['__Host-sign-in'];
    expect(leftOver).toBe('');

    const replay = await comeBack({ code: 'good-code', state }, leftOver ?? '');

    expect(replay.headers.get('Location')).toBe('/?sign-in=failed#/progress');
    expect(await countSessions()).toBe(1);
  });

  it.each(['/#/bugs?language=java', '/#/'])(
    'brings a player who cancels back to %s, with nothing to say',
    async (page) => {
      const { cookie, state } = await beginSignIn(page);
      const response = await comeBack({ error: 'access_denied', state }, cookie);

      expect(response.headers.get('Location')).toBe(page);
      expect(cookiesFrom(response)['__Host-sign-in']).toBe('');
    },
  );

  it.each([
    ['/lessons/java-arrays', '/lessons/java-arrays?sign-in=failed'],
    ['/#/bugs?language=java', '/?sign-in=failed#/bugs?language=java'],
    ['/#/', '/?sign-in=failed#/'],
  ])('says on %s that signing in failed there', async (page, address) => {
    const { cookie } = await beginSignIn(page);
    const response = await comeBack({ code: 'planted', state: 'made-up' }, cookie);

    expect(response.headers.get('Location')).toBe(address);
  });

  it.each([
    ['is down', async () => new Response('Unavailable', { status: 503 })],
    ['cannot be reached', async () => Promise.reject(new Error('network'))],
    ['refuses the code', async () => Response.json({ error: 'bad_verification_code' })],
    ['sends something unexpected', async () => Response.json({ hello: 'there' })],
  ])('brings the player back to the site when GitHub %s', async (_, answer) => {
    const { cookie, state } = await beginSignIn();
    github.mockImplementation(answer);
    const response = await comeBack({ code: 'secret-code', state }, cookie);

    expect(response.status).toBe(303);
    expect(response.headers.get('Location')).toBe('/?sign-in=failed#/progress');
    expect(await countSessions()).toBe(0);
    expect(errors).toHaveBeenCalledOnce();
    expect(JSON.stringify(errors.mock.calls)).not.toContain('secret-code');
  });
});

describe('GET /api/session', () => {
  it('sets no cookie for someone who never signed in', async () => {
    const response = await call('/api/session');

    expect(await response.json()).toEqual({
      signInWith: ['github', 'google'],
      needsAccount: false,
      player: null,
    });
    expect(response.headers.has('Set-Cookie')).toBe(false);
  });

  it.each([
    ['only GitHub', { GOOGLE_CLIENT_SECRET: '' }, ['github']],
    ['only Google', { GITHUB_CLIENT_ID: '' }, ['google']],
    ['neither', { GITHUB_CLIENT_SECRET: '', GOOGLE_CLIENT_ID: '' }, []],
  ])('offers what the site is set up for: %s', async (_, missing, signInWith) => {
    const response = await worker.fetch(new Request(`${site}/api/session`), { ...env, ...missing });

    expect(await response.json()).toEqual({ signInWith, needsAccount: false, player: null });
  });

  it.each([
    ['yes', {}, true],
    ['no', {}, false],
    ['yes', { GITHUB_CLIENT_ID: '', GOOGLE_CLIENT_ID: '' }, false],
  ])(
    'says whether playing takes an account: %s with %o',
    async (setting, missing, needsAccount) => {
      const response = await worker.fetch(new Request(`${site}/api/session`), {
        ...env,
        ...missing,
        PLAY_NEEDS_ACCOUNT: setting,
      });
      expect(await response.json()).toMatchObject({ needsAccount });
    },
  );

  it('clears a cookie that no session matches, such as one from another site', async () => {
    const response = await sessionFor('from-somewhere-else');

    expect(await response.json()).toMatchObject({ player: null });
    expect(cookiesFrom(response)).toEqual({ '__Host-session': '' });
  });

  it('ends a session 30 days after it was last used', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-01T12:00:00Z') });
    const token = await signIn();

    vi.setSystemTime(Date.now() + 29 * day);
    const used = await sessionFor(token);
    expect(await used.json()).toMatchObject({ player: { username: 'mira-dev' } });
    expect(cookiesFrom(used)).toEqual({ '__Host-session': token });

    vi.setSystemTime(Date.now() + 29 * day);
    expect(await (await sessionFor(token)).json()).toMatchObject({
      player: { username: 'mira-dev' },
    });

    vi.setSystemTime(Date.now() + 30 * day);
    expect(await (await sessionFor(token)).json()).toMatchObject({ player: null });
  });

  it('leaves the expiry alone when the session was used in the last day', async () => {
    const response = await sessionFor(await signIn());

    expect(response.headers.has('Set-Cookie')).toBe(false);
  });
});

describe('POST /api/sign-out', () => {
  it('ends the session on the server, so a copied cookie stops working', async () => {
    const token = await signIn();
    const response = await post('/api/sign-out', cookieHeader('__Host-session', token));

    expect(response.status).toBe(204);
    expect(cookiesFrom(response)).toEqual({ '__Host-session': '' });
    expect(await (await sessionFor(token)).json()).toMatchObject({ player: null });
  });

  it('leaves the player’s other devices signed in', async () => {
    const phone = await signIn();
    const laptop = await signIn();
    await post('/api/sign-out', cookieHeader('__Host-session', phone));

    expect(await (await sessionFor(laptop)).json()).toMatchObject({
      player: { username: 'mira-dev' },
    });
  });

  it('ignores a request from another site', async () => {
    const token = await signIn();
    const response = await call('/api/sign-out', {
      method: 'POST',
      headers: { Origin: 'https://elsewhere.test', ...cookieHeader('__Host-session', token) },
    });

    expect(response.status).toBe(403);
    expect(await countSessions()).toBe(1);
  });
});
