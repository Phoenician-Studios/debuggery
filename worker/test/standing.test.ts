import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Standing } from '../../shared/standing.ts';
import worker from '../src/index.ts';
import type { Identity } from '../src/provider.ts';
import { startSession } from '../src/sessions.ts';
import { countingLimit } from './countingLimit.ts';

const site = 'https://debuggery.test';
const adminId = 5550142;
const noon = new Date('2027-01-05T12:00:00Z');

const mira: Identity = { provider: 'github', id: 1, username: 'mira-dev' };
const admin: Identity = { provider: 'github', id: adminId, username: 'the-admin' };

const signIn = async (identity: Identity) =>
  `__Host-session=${await startSession(env.DB, identity, new Date())}`;

const catalog = { levels: [], galaxies: [], problems: ['chunk', 'unique'], blueprints: [] };
// The real file only exists after a build.
const assets = { fetch: async () => Response.json(catalog) } as unknown as Fetcher;

function call(path: string, cookie: string, body?: unknown) {
  return worker.fetch(
    new Request(`${site}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Origin: site, Cookie: cookie },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    }),
    {
      ...env,
      ADMINS: `github:${adminId}`,
      ASSETS: assets,
      API_LIMIT: countingLimit(Infinity),
      PLAYS_LIMIT: countingLimit(Infinity),
    },
  );
}

/** What an admin does on the account's page. */
const setStanding = async (standing: Standing, id = 1) =>
  call('/api/admin/account/standing', await signIn(admin), { id, standing });

/** What an admin reads about the account. */
const openAccount = async (id = 1) =>
  (await call(`/api/admin/account?id=${id}`, await signIn(admin))).json();

/** What the site tells the browser with this cookie about its player. */
async function standingSeenBy(cookie: string): Promise<unknown> {
  const { player } = await (
    await call('/api/session', cookie)
  ).json<{
    player: { standing: unknown } | null;
  }>();
  return player?.standing;
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: noon });
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await env.DB.prepare('DELETE FROM players').run();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/admin/account/standing', () => {
  it('counts from the account’s next request, in every browser, until it’s lifted', async () => {
    const browsers = [await signIn(mira), await signIn(mira)];
    const seen = () => Promise.all(browsers.map(standingSeenBy));
    expect(await seen()).toEqual(['active', 'active']);

    expect((await setStanding('blocked')).status).toBe(204);
    expect(await seen()).toEqual(['blocked', 'blocked']);
    await setStanding('read-only');
    expect(await seen()).toEqual(['read-only', 'read-only']);
    await setStanding('active');
    expect(await seen()).toEqual(['active', 'active']);
  });

  it('refuses to limit an account on the list of admins', async () => {
    const cookie = await signIn(admin);
    for (const standing of ['read-only', 'blocked'] as const) {
      const answer = await setStanding(standing, adminId);
      expect(answer.status).toBe(409);
      expect(await answer.json()).toEqual({ error: 'admin' });
    }
    expect(await standingSeenBy(cookie)).toBe('active');
  });

  it('answers that a deleted account is gone', async () => {
    const answer = await setStanding('blocked', 404);
    expect(answer.status).toBe(410);
    expect(await answer.json()).toEqual({ error: 'gone' });
  });

  it.each([{}, { id: 1 }, { id: 1, standing: 'banned' }, { id: '1', standing: 'blocked' }])(
    'refuses %j',
    async (body) => {
      const answer = await call('/api/admin/account/standing', await signIn(admin), body);
      expect(answer.status).toBe(400);
    },
  );

  it('is only there for admins', async () => {
    const cookie = await signIn(mira);
    for (const someone of ['', cookie]) {
      const answer = await call('/api/admin/account/standing', someone, {
        id: 1,
        standing: 'read-only',
      });
      expect(answer.status).toBe(404);
      expect(await answer.json()).toEqual({ error: 'not-found' });
    }
    expect(await standingSeenBy(cookie)).toBe('active');
  });

  it('shows admins who changed it and when', async () => {
    await signIn(mira);
    expect(await openAccount()).toMatchObject({
      account: { standing: 'active' },
      standingChange: null,
    });

    await setStanding('read-only');
    expect(await openAccount()).toMatchObject({
      account: { standing: 'read-only' },
      standingChange: { at: noon.toISOString(), by: 'the-admin' },
    });
  });
});

const nothingNew = { lastResetId: null, bestScores: {}, openedGalaxies: [], solvedProblems: [] };
const solvedChunk = { ...nothingNew, solvedProblems: ['chunk'] };
const newName = { chosenName: 'Nova', avatar: 'rocket' };

describe('A read-only account', () => {
  it('still sees what’s saved, and nothing new is saved to it', async () => {
    const cookie = await signIn(mira);
    await call('/api/progress', cookie, solvedChunk);
    await setStanding('read-only');

    const answer = await call('/api/progress', cookie, {
      ...solvedChunk,
      solvedProblems: ['chunk', 'unique'],
    });
    expect(answer.status).toBe(200);
    expect(await answer.json()).toMatchObject({
      playerId: 1,
      solvedProblems: ['chunk'],
      standing: 'read-only',
    });
    await setStanding('active');
    expect(await (await call('/api/progress', cookie, nothingNew)).json()).toMatchObject({
      solvedProblems: ['chunk'],
      standing: 'active',
    });
  });

  it('can’t change its name or avatar', async () => {
    const cookie = await signIn(mira);
    await setStanding('read-only');
    const answer = await call('/api/account/profile', cookie, newName);
    expect(answer.status).toBe(403);
    expect(await answer.json()).toEqual({ error: 'read-only' });
  });
});

describe('A blocked account', () => {
  it.each([
    ['/api/progress', solvedChunk],
    ['/api/progress/reset', { resetId: crypto.randomUUID() }],
    ['/api/account/profile', newName],
    ['/api/plays', { item: 'chunk', event: 'start' }],
  ])('can’t use %s, and that doesn’t count against it', async (path, body) => {
    const cookie = await signIn(mira);
    await setStanding('blocked');

    const answer = await call(path, cookie, body);
    expect(answer.status).toBe(403);
    expect(await answer.json()).toEqual({ error: 'blocked' });
    expect(await openAccount()).toMatchObject({ activity: [], refusals: [] });
  });

  it.each(['/api/sign-out', '/api/sign-out/everywhere', '/api/account/delete'])(
    'can still use %s',
    async (path) => {
      const cookie = await signIn(mira);
      await setStanding('blocked');
      expect((await call(path, cookie, {})).status).toBe(204);
      expect(await standingSeenBy(cookie)).toBeUndefined();
    },
  );
});

/** Goes through GitHub's or Google's page, and answers the session cookie. */
async function signInThrough(path: string): Promise<string> {
  const cookieFrom = (response: Response, name: string) =>
    response.headers
      .getSetCookie()
      .find((text) => text.startsWith(`${name}=`))
      ?.split(';')[0] ?? '';
  const sent = await call(path, '', {});
  const state = new URL(sent.headers.get('Location') ?? '').searchParams.get('state') ?? '';
  const back = `${path}/callback?${new URLSearchParams({ code: 'good-code', state })}`;
  return cookieFrom(await call(back, cookieFrom(sent, '__Host-sign-in')), '__Host-session');
}

describe.each([
  ['GitHub', '/api/sign-in'],
  ['Google', '/api/sign-in/google'],
])('A %s account that’s deleted', (_provider, path) => {
  const whoAmI = { id: 7, login: 'orla-dev', sub: '110169484474386276334', given_name: 'Orla' };

  beforeEach(async () => {
    await env.DB.prepare('DELETE FROM kept_standings').run();
    vi.stubGlobal('fetch', async () => Response.json({ ...whoAmI, access_token: 'token' }));
  });

  async function deleteAs(standing: Standing) {
    const cookie = await signInThrough(path);
    const { player } = await (
      await call('/api/session', cookie)
    ).json<{ player: { id: number } }>();
    if (standing !== 'active') await setStanding(standing, player.id);
    expect((await call('/api/account/delete', cookie, {})).status).toBe(204);
  }

  it('is still limited when it comes back, until an admin lifts it', async () => {
    await deleteAs('blocked');
    expect(await standingSeenBy(await signInThrough(path))).toBe('blocked');
    await deleteAs('read-only');
    expect(await standingSeenBy(await signInThrough(path))).toBe('read-only');
    await deleteAs('active');
    expect(await standingSeenBy(await signInThrough(path))).toBe('read-only');
  });

  it('leaves nothing behind that says whose it was', async () => {
    await deleteAs('blocked');
    const { results } = await env.DB.prepare('SELECT * FROM kept_standings').all();
    expect(results).toEqual([
      {
        account_key: expect.stringMatching(/^[\w-]{43}$/),
        standing: 'blocked',
        since: noon.toISOString(),
        set_by: adminId,
        deleted_at: noon.toISOString(),
      },
    ]);
  });
});
