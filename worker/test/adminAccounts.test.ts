import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { accountDetailsSchema, accountListSchema } from '../../shared/adminAccounts.ts';
import type { PlayEvent } from '../../shared/plays.ts';
import worker from '../src/index.ts';
import type { Identity } from '../src/provider.ts';
import { startSession } from '../src/sessions.ts';
import { countingLimit } from './countingLimit.ts';

const site = 'https://debuggery.test';
const adminId = 5550142;
const catalog = {
  levels: ['pagination-gap'],
  galaxies: [],
  problems: ['chunk'],
  blueprints: ['ticket-sale'],
};
// The real file only exists after a build.
const assets = { fetch: async () => Response.json(catalog) } as unknown as Fetcher;
const noon = new Date('2027-01-05T12:00:00Z');
const dayBefore = new Date('2027-01-04T12:00:00Z');

/** Signs somebody in, and returns the cookie their browser sends from then on. */
const signIn = async (identity: Identity, at = noon) =>
  `__Host-session=${await startSession(env.DB, identity, at)}`;

const mira: Identity = { provider: 'github', id: 1, username: 'mira-dev' };
const sam: Identity = { provider: 'google', id: '110169484474386276334', username: 'Sam' };
const admin: Identity = { provider: 'github', id: adminId, username: 'the-admin' };

function call(path: string, cookie: string, body?: unknown) {
  return worker.fetch(
    new Request(`${site}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Origin: site, Cookie: cookie },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    }),
    { ...env, ADMINS: `github:${adminId}`, ASSETS: assets },
  );
}

/** What the site sends the first time somebody starts or solves something. */
const play = (cookie: string, item: string, event: PlayEvent) =>
  call('/api/plays', cookie, { item, event });

/** The accounts as an admin sees them, without the admin's own. */
async function listAccounts() {
  const response = await call('/api/admin/accounts', await signIn(admin));
  expect(response.status).toBe(200);
  const { accounts } = accountListSchema.parse(await response.json());
  return accounts.filter(({ id }) => id !== adminId);
}

/** One account as an admin sees it. */
async function openAccount(id: number) {
  const response = await call(`/api/admin/account?id=${id}`, await signIn(admin));
  expect(response.status).toBe(200);
  return accountDetailsSchema.parse(await response.json());
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: noon });
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await env.DB.prepare('DELETE FROM players').run();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('GET /api/admin/accounts', () => {
  it('lists who has an account, with the one used last on top', async () => {
    const cookie = await signIn(mira, new Date('2026-12-28T09:00:00Z'));
    await call('/api/account/profile', cookie, { chosenName: 'Mira', avatar: 'rocket' });
    await signIn(sam, new Date('2027-01-04T10:00:00Z'));

    expect(await listAccounts()).toEqual([
      {
        id: 1,
        username: 'mira-dev',
        provider: 'github',
        signedUpAt: '2026-12-28T09:00:00.000Z',
        // Choosing a name counts as using the account. Nobody else gets to see the name.
        lastPlayedAt: noon.toISOString(),
        standing: 'active',
        started: 0,
        solved: 0,
        refused: 0,
      },
      {
        id: expect.any(Number),
        username: 'Sam',
        provider: 'google',
        signedUpAt: '2027-01-04T10:00:00.000Z',
        lastPlayedAt: '2027-01-04T10:00:00.000Z',
        standing: 'active',
        started: 0,
        solved: 0,
        refused: 0,
      },
    ]);
  });

  it('counts what each account started and solved, once for each thing', async () => {
    const cookie = await signIn(mira);
    await signIn(sam, dayBefore);
    await play(cookie, 'chunk', 'start');
    await play(cookie, 'chunk', 'start');
    await play(cookie, 'chunk', 'solve');
    await play(cookie, 'ticket-sale', 'start');
    expect((await play('', 'pagination-gap', 'start')).status).toBe(204);

    expect(await listAccounts()).toMatchObject([
      { username: 'mira-dev', started: 2, solved: 1 },
      { username: 'Sam', started: 0, solved: 0 },
    ]);
  });
});

describe('GET /api/admin/account', () => {
  it('shows what an account started and solved, and when', async () => {
    const cookie = await signIn(mira);
    await play(cookie, 'chunk', 'start');
    vi.setSystemTime(new Date('2027-01-05T12:20:00Z'));
    await play(cookie, 'chunk', 'solve');
    await play(await signIn(sam), 'ticket-sale', 'start');

    expect(await openAccount(1)).toEqual({
      account: {
        id: 1,
        username: 'mira-dev',
        provider: 'github',
        signedUpAt: noon.toISOString(),
        lastPlayedAt: noon.toISOString(),
        standing: 'active',
        started: 1,
        solved: 1,
        refused: 0,
      },
      standingChange: null,
      activity: [
        { item: 'chunk', event: 'solve', at: '2027-01-05T12:20:00.000Z' },
        { item: 'chunk', event: 'start', at: '2027-01-05T12:00:00.000Z' },
      ],
      refusals: [],
    });
  });

  it.each([
    ['an account that’s gone', '?id=404', 410],
    ['a word', '?id=mira-dev', 400],
    ['no account', '', 400],
  ])('turns down %s', async (_, query, status) => {
    const response = await call(`/api/admin/account${query}`, await signIn(admin));
    expect(response.status).toBe(status);
  });
});

describe('requests that were refused', () => {
  const profile = { chosenName: 'Mira', avatar: 'rocket' };
  const madeUpProgress = {
    bestScores: {},
    openedGalaxies: [],
    solvedProblems: ['made-up'],
    lastResetId: null,
  };

  it('count for the account that sent them, by day and reason', async () => {
    const cookie = await signIn(mira, dayBefore);
    vi.setSystemTime(dayBefore);
    await call('/api/account/profile', cookie, { avatar: 'rocket' });
    vi.setSystemTime(noon);
    await call('/api/account/profile', cookie, { avatar: 'rocket' });
    await call('/api/account/profile', cookie, 'not a profile');
    await call('/api/account/profile', cookie, { ...profile, extra: 'x'.repeat(60_000) });
    await call('/api/progress', cookie, madeUpProgress);
    await call('/api/account/profile', cookie, profile);

    const { account, refusals } = await openAccount(1);
    expect(account.refused).toBe(5);
    expect(refusals).toEqual([
      { day: '2027-01-05', reason: 'invalid-body', count: 2 },
      { day: '2027-01-05', reason: 'too-large', count: 1 },
      { day: '2027-01-05', reason: 'unknown-id', count: 1 },
      { day: '2027-01-04', reason: 'invalid-body', count: 1 },
    ]);
  });

  it('count for plays too, and only for whoever is signed in', async () => {
    const cookie = await signIn(mira);
    expect((await play(cookie, 'made-up', 'start')).status).toBe(400);
    expect((await call('/api/plays', cookie, {})).status).toBe(400);
    expect((await play('', 'made-up', 'start')).status).toBe(400);

    expect((await openAccount(1)).refusals).toEqual([
      { day: '2027-01-05', reason: 'invalid-body', count: 1 },
      { day: '2027-01-05', reason: 'unknown-id', count: 1 },
    ]);
  });

  it('from the last 7 days put an account at the top of the list', async () => {
    const wrongShape = (cookie: string) => call('/api/account/profile', cookie, {});
    const samsCookie = await signIn(sam, dayBefore);
    await signIn(mira);
    await wrongShape(samsCookie);
    expect(await listAccounts()).toMatchObject([
      { username: 'Sam', refused: 1 },
      { username: 'mira-dev', refused: 0 },
    ]);

    vi.setSystemTime(new Date('2027-01-11T23:59:00Z'));
    expect(await listAccounts()).toMatchObject([{ refused: 1 }, { refused: 0 }]);
    vi.setSystemTime(new Date('2027-01-12T00:01:00Z'));
    expect(await listAccounts()).toMatchObject([{ refused: 0 }, { refused: 0 }]);
  });

  it('because of the account’s limit are counted too, up to a thousand a day', async () => {
    const cookie = await signIn(mira);
    const overLimit = () =>
      worker.fetch(
        new Request(`${site}/api/account/profile`, {
          method: 'POST',
          headers: { Origin: site, Cookie: cookie },
        }),
        { ...env, ACCOUNT_LIMIT: countingLimit(0) },
      );
    await overLimit();
    await env.DB.prepare('UPDATE refusals SET count = 999').run();
    await overLimit();
    await overLimit();

    expect((await openAccount(1)).refusals).toEqual([
      { day: '2027-01-05', reason: 'too-many', count: 1000 },
    ]);
  });
});

it('keeps nothing about an account that has been deleted', async () => {
  const cookie = await signIn(mira);
  await play(cookie, 'chunk', 'start');
  await call('/api/account/profile', cookie, {});
  await call('/api/account/delete', cookie, {});

  await signIn(mira);
  expect(await openAccount(1)).toMatchObject({ activity: [], refusals: [] });
});
