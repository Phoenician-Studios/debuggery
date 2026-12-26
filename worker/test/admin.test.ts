import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';
import { routes } from '../src/routes.ts';
import { endAllSessions, startSession } from '../src/sessions.ts';

const site = 'https://debuggery.test';
/** Long enough that it can't turn up in a request's random id. */
const miraId = 5550142;
const mira = `github:${miraId}`;

interface Visit {
  /** The session cookie's value. Nobody is signed in without one. */
  token?: string | undefined;
  admins?: string | undefined;
  method?: string;
  origin?: string | undefined;
}

function visit(path: string, { token, admins, method = 'GET', origin }: Visit = {}) {
  const headers = new Headers();
  if (token) headers.set('Cookie', `__Host-session=${token}`);
  if (origin) headers.set('Origin', origin);
  return worker.fetch(new Request(`${site}${path}`, { method, headers }), {
    ...env,
    ...(admins !== undefined && { ADMINS: admins }),
  });
}

/** Everything a browser gets to see, apart from the id that each request has of its own. */
async function answerOf(response: Response) {
  const headers = [...response.headers].filter(([name]) => name !== 'x-request-id');
  return { status: response.status, headers, body: await response.text() };
}

const signInWithGoogle = (id: string) =>
  startSession(env.DB, { provider: 'google', id, username: 'Mira' }, new Date());

const signInWithGitHub = (id: number, username = 'mira-dev') =>
  startSession(env.DB, { provider: 'github', id, username }, new Date());

let info: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;

const linesIn = (spy: typeof info): string[] =>
  spy.mock.calls.map((args: unknown[]) => String(args[0]));

/** The routes in the log, with the refused requests first. */
const loggedRoutes = () =>
  [...linesIn(errors), ...linesIn(info)].map((line) => JSON.parse(line).route);

beforeEach(async () => {
  info = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await env.DB.prepare('DELETE FROM players').run();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('who gets into admin', () => {
  it('lets in a GitHub account that’s on the list', async () => {
    const response = await visit('/api/admin', {
      token: await signInWithGitHub(miraId),
      admins: mira,
    });

    expect(response.status).toBe(204);
  });

  it('answers a visitor exactly as for an address that doesn’t exist', async () => {
    const response = await visit('/api/admin', { admins: mira });

    expect(await answerOf(response)).toEqual(await answerOf(await visit('/api/nothing-here')));
  });

  it('answers a signed-in player the same way', async () => {
    const token = await signInWithGitHub(7);

    expect(await answerOf(await visit('/api/admin', { token, admins: mira }))).toEqual(
      await answerOf(await visit('/api/nothing-here', { token })),
    );
  });

  it('lets in a Google account that’s on the list', async () => {
    const id = '110169484474386276334';
    const token = await signInWithGoogle(id);

    expect((await visit('/api/admin', { token, admins: `google:${id}` })).status).toBe(204);
  });

  it.each([
    // As JavaScript numbers, these two are the same.
    ['a Google id that differs in the last digit', 'google:110169484474386276335'],
    ['a GitHub account with the same id', 'github:110169484474386276334'],
  ])('doesn’t take a Google account for %s', async (_, admins) => {
    const token = await signInWithGoogle('110169484474386276334');

    expect((await visit('/api/admin', { token, admins })).status).toBe(404);
  });

  it('goes by the account and not the username, which can change hands', async () => {
    await signInWithGitHub(miraId, 'mira-dev');
    const newOwner = await signInWithGitHub(7, 'mira-dev');
    const renamed = await signInWithGitHub(miraId, 'mira-renamed');

    expect((await visit('/api/admin', { token: newOwner, admins: mira })).status).toBe(404);
    expect((await visit('/api/admin', { token: renamed, admins: mira })).status).toBe(204);
  });

  it('refuses the next request of someone taken off the list', async () => {
    const token = await signInWithGitHub(miraId);

    expect((await visit('/api/admin', { token, admins: `${mira}, github:7` })).status).toBe(204);
    expect((await visit('/api/admin', { token, admins: 'github:7' })).status).toBe(404);
  });

  it('refuses a session that has run out', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-01T12:00:00Z') });
    const token = await signInWithGitHub(miraId);
    vi.setSystemTime(new Date('2026-12-31T12:00:00Z'));

    expect((await visit('/api/admin', { token, admins: mira })).status).toBe(404);
  });

  it('refuses a session that the admin ended everywhere', async () => {
    const token = await signInWithGitHub(miraId);
    await endAllSessions(env.DB, miraId);

    expect((await visit('/api/admin', { token, admins: mira })).status).toBe(404);
  });

  it('finds an account anywhere on the list, whatever the spaces around it', async () => {
    const response = await visit('/api/admin', {
      token: await signInWithGitHub(miraId),
      admins: ` github:7,  ${mira} \n`,
    });

    expect(response.status).toBe(204);
  });

  it.each([
    ['a word instead of an account', `${mira}, mira-dev`],
    ['a username', `${mira}, github:mira-dev`],
    ['an email address', `${mira}, google:mira@example.com`],
    ['another provider', `${mira}, gitlab:7`],
    ['the made-up id of a Google player', `${mira}, github:-7`],
    ['an id that starts with zero', `${mira}, github:07`],
    ['nothing after the last comma', `${mira},`],
  ])('lets nobody in when the list has %s', async (_, admins) => {
    const token = await signInWithGitHub(miraId);

    expect((await visit('/api/admin', { token, admins })).status).toBe(404);
  });

  it.each([
    ['there’s no list', undefined, 'ADMINS is missing or empty'],
    ['the list is empty', ' ', 'ADMINS is missing or empty'],
    ['an entry can’t be read', `${mira}, github:mira-dev`, 'Entry 2 in ADMINS can’t be read'],
    ['the account isn’t on it', 'github:7', 'The account isn’t on the list of admins'],
  ])('logs why nobody got in when %s, and no account', async (_, admins, reason) => {
    const token = await signInWithGitHub(miraId);
    const response = await visit('/api/admin', { token, admins });

    expect(response.status).toBe(404);
    const lines = linesIn(errors);
    expect(lines.map((line) => JSON.parse(line))).toMatchObject([
      { route: '/api/admin', status: 404, error: `HandledError: ${reason}` },
    ]);
    expect(lines.join()).not.toMatch(/github|mira|5550142/);
  });
});

describe('every address behind the gate', () => {
  const adminRoutes = routes.filter(({ path }) => path.startsWith('/api/admin'));

  it.each(adminRoutes)('opens $method $path for an admin alone', async ({ method, path }) => {
    const player = await signInWithGitHub(7);
    const admin = await signInWithGitHub(miraId);
    const unknown = await answerOf(await visit('/api/nothing-here', { method }));
    const ask = (token?: string) => visit(path, { token, admins: mira, method, origin: site });

    expect(await answerOf(await ask())).toEqual(unknown);
    expect(await answerOf(await ask(player))).toEqual(unknown);
    expect((await ask(admin)).status).not.toBe(404);
  });

  it.each([
    ['GET', '/api/admin/'],
    ['GET', '/api/admin/nothing-here'],
    ['POST', '/api/admin'],
  ])(
    'answers a player’s %s %s like an unknown address, and logs that it was refused',
    async (method, path) => {
      const token = await signInWithGitHub(7);
      const answer = await answerOf(
        await visit(path, { token, admins: mira, method, origin: site }),
      );

      expect(answer).toEqual(await answerOf(await visit('/api/nothing-here', { method })));
      expect(loggedRoutes()).toEqual(['/api/admin', 'unknown']);
    },
  );

  it('starts at /api/admin and not at addresses that only begin alike', async () => {
    await visit('/api/administrator', { admins: mira });

    expect(loggedRoutes()).toEqual(['unknown']);
  });

  it.each([
    ['another site', 'https://elsewhere.test'],
    ['a page that doesn’t say where it is', undefined],
  ])('refuses a change that %s asks for in an admin’s name', async (_, origin) => {
    const token = await signInWithGitHub(miraId);
    const response = await visit('/api/admin', { token, admins: mira, method: 'POST', origin });

    expect(response.status).toBe(403);
  });
});
