import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { savedProgressSchema, type ProgressUpdate } from '../../shared/progress.ts';
import worker from '../src/index.ts';
import { startSession } from '../src/sessions.ts';

const site = 'https://debuggery.test';
const catalog = {
  levels: ['pagination-gap', 'n-plus-one'],
  galaxies: ['javascript', 'java'],
  problems: ['every-page'],
};
// The real file only exists after a build.
const assets = { fetch: async () => Response.json(catalog) } as unknown as Fetcher;

const nothing: ProgressUpdate = {
  lastResetId: null,
  bestScores: {},
  openedGalaxies: [],
  solvedProblems: [],
};

const post = (path: string, token: string, body: unknown = {}, origin = site) =>
  worker.fetch(
    new Request(`${site}${path}`, {
      method: 'POST',
      headers: { Origin: origin, Cookie: `__Host-session=${token}` },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    { ...env, ASSETS: assets },
  );

async function sync(token: string, update: Partial<ProgressUpdate> = {}) {
  const response = await post('/api/progress', token, { ...nothing, ...update });
  expect(response.status).toBe(200);
  return savedProgressSchema.parse(await response.json());
}

const reset = (token: string, resetId: string = crypto.randomUUID()) =>
  post('/api/progress/reset', token, { resetId });

let mira: string;
let sam: string;

beforeEach(async () => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await env.DB.prepare('DELETE FROM players').run();
  mira = await startSession(env.DB, { provider: 'github', id: 1, username: 'mira' }, new Date());
  sam = await startSession(env.DB, { provider: 'github', id: 2, username: 'sam' }, new Date());
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('POST /api/progress', () => {
  it('gives a second device what the first one saved', async () => {
    await sync(mira, {
      bestScores: { 'pagination-gap': 80 },
      openedGalaxies: ['java'],
      solvedProblems: ['every-page'],
    });

    expect(await sync(mira)).toEqual({
      playerId: 1,
      lastResetId: expect.any(String),
      bestScores: { 'pagination-gap': 80 },
      openedGalaxies: ['java'],
      solvedProblems: ['every-page'],
    });
  });

  it('keeps the higher score for each Level, whichever side has it', async () => {
    await sync(mira, { bestScores: { 'pagination-gap': 80, 'n-plus-one': 40 } });

    expect(
      await sync(mira, { bestScores: { 'pagination-gap': 55, 'n-plus-one': 90 } }),
    ).toMatchObject({ bestScores: { 'pagination-gap': 80, 'n-plus-one': 90 } });
  });

  it('writes nothing when nothing has changed', async () => {
    const same = { ...nothing, bestScores: { 'pagination-gap': 80 }, openedGalaxies: ['java'] };
    await sync(mira, same);
    // Two sessions and the first sync have written by now.
    const before = await env.DB.prepare('SELECT total_changes() AS n').first('n');
    await sync(mira, same);

    expect(await env.DB.prepare('SELECT total_changes() AS n').first('n')).toBe(before);
    expect(before).toBeGreaterThan(0);
  });

  it('never shows or changes another player’s progress', async () => {
    await sync(mira, { bestScores: { 'pagination-gap': 80 } });

    expect(await sync(sam, { bestScores: { 'pagination-gap': 30 } })).toMatchObject({
      playerId: 2,
      bestScores: { 'pagination-gap': 30 },
    });
    await reset(sam);
    expect(await sync(mira)).toMatchObject({
      bestScores: { 'pagination-gap': 80 },
    });
  });

  it.each([
    ['a score over 100', { bestScores: { 'pagination-gap': 101 } }],
    ['a score under 0', { bestScores: { 'pagination-gap': -1 } }],
    ['part of a point', { bestScores: { 'pagination-gap': 50.5 } }],
    ['an unknown Level', { bestScores: { 'made-up': 50 } }],
    ['an unknown Galaxy', { openedGalaxies: ['made-up'] }],
    ['an unknown Problem', { solvedProblems: ['made-up'] }],
  ])('refuses %s and saves none of it', async (_, bad) => {
    const body = { ...nothing, solvedProblems: ['every-page'], ...bad };
    expect((await post('/api/progress', mira, body)).status).toBe(400);

    expect(await sync(mira)).toMatchObject({ bestScores: {}, solvedProblems: [] });
  });

  it('refuses a body that is not JSON, or is far too big', async () => {
    expect((await post('/api/progress', mira, 'scores please')).status).toBe(400);
    expect((await post('/api/progress', mira, 'x'.repeat(50_001))).status).toBe(413);
  });
});

describe('POST /api/progress/reset', () => {
  it('clears what was saved', async () => {
    await sync(mira, {
      bestScores: { 'pagination-gap': 80 },
      openedGalaxies: ['java'],
      solvedProblems: ['every-page'],
    });
    const resetId = crypto.randomUUID();
    const response = await reset(mira, resetId);

    expect(await response.json()).toEqual({
      playerId: 1,
      lastResetId: resetId,
      bestScores: {},
      openedGalaxies: [],
      solvedProblems: [],
    });
  });

  it('clears nothing the second time the same reset arrives', async () => {
    const resetId = crypto.randomUUID();
    await reset(mira, resetId);
    await sync(mira, {
      lastResetId: resetId,
      bestScores: { 'n-plus-one': 60 },
      openedGalaxies: ['java'],
      solvedProblems: ['every-page'],
    });

    expect(await (await reset(mira, resetId)).json()).toEqual({
      playerId: 1,
      lastResetId: resetId,
      bestScores: { 'n-plus-one': 60 },
      openedGalaxies: ['java'],
      solvedProblems: ['every-page'],
    });
  });

  it('clears nothing when a reset arrives again after another device has reset', async () => {
    const phoneReset = crypto.randomUUID();
    const laptopReset = crypto.randomUUID();
    await reset(mira, phoneReset);
    await reset(mira, laptopReset);
    await sync(mira, { lastResetId: laptopReset, bestScores: { 'n-plus-one': 60 } });

    expect(await (await reset(mira, phoneReset)).json()).toMatchObject({
      lastResetId: laptopReset,
      bestScores: { 'n-plus-one': 60 },
    });
  });

  it('refuses a reset without an id', async () => {
    await sync(mira, { bestScores: { 'pagination-gap': 80 } });
    expect((await post('/api/progress/reset', mira)).status).toBe(400);
    expect(await sync(mira)).toMatchObject({ bestScores: { 'pagination-gap': 80 } });
  });

  it('keeps a device that missed the reset from bringing old scores back', async () => {
    const old = { bestScores: { 'pagination-gap': 80 }, openedGalaxies: ['java'] };
    const { lastResetId: before } = await sync(mira, old);
    const lastResetId = crypto.randomUUID();
    await reset(mira, lastResetId);

    expect(await sync(mira, { ...old, lastResetId: before })).toMatchObject({
      lastResetId,
      bestScores: {},
      openedGalaxies: [],
    });
    expect(await sync(mira, { bestScores: { 'n-plus-one': 60 }, lastResetId })).toMatchObject({
      bestScores: { 'n-plus-one': 60 },
    });
  });
});

describe('POST /api/sign-out/everywhere', () => {
  it('ends every session of the player and nobody else’s, and keeps their progress', async () => {
    const phone = await startSession(
      env.DB,
      { provider: 'github', id: 1, username: 'mira' },
      new Date(),
    );
    const bestScores = { 'pagination-gap': 80 };
    await sync(mira, { bestScores });
    const response = await post('/api/sign-out/everywhere', mira);

    expect(response.status).toBe(204);
    expect(response.headers.get('Set-Cookie')).toMatch(/^__Host-session=; .*Max-Age=0/);
    expect((await post('/api/progress', mira, nothing)).status).toBe(401);
    expect((await post('/api/progress', phone, nothing)).status).toBe(401);
    expect((await post('/api/progress', sam, nothing)).status).toBe(200);
    const again = await startSession(
      env.DB,
      { provider: 'github', id: 1, username: 'mira' },
      new Date(),
    );
    expect(await sync(again, {})).toMatchObject({ bestScores });
  });
});

describe('POST /api/account/delete', () => {
  it('deletes every row about the player and signs them out everywhere', async () => {
    const phone = await startSession(
      env.DB,
      { provider: 'github', id: 1, username: 'mira' },
      new Date(),
    );
    const update = {
      bestScores: { 'pagination-gap': 80 },
      openedGalaxies: ['java'],
      solvedProblems: ['every-page'],
    };
    await reset(mira);
    await reset(sam);
    await sync(mira, update);
    await sync(sam, update);
    const response = await post('/api/account/delete', mira);

    expect(response.status).toBe(204);
    expect(response.headers.get('Set-Cookie')).toMatch(/^__Host-session=; .*Max-Age=0/);
    expect((await post('/api/progress', phone, nothing)).status).toBe(401);
    const tables = [
      'players',
      'sessions',
      'resets',
      'best_scores',
      'opened_galaxies',
      'solved_problems',
    ];
    for (const table of tables) {
      const { results } = await env.DB.prepare(`SELECT github_id FROM ${table}`).all();
      expect(results, table).toEqual([{ github_id: 2 }]);
    }
  });

  it('keeps a deleted account’s progress out of a new one for the same player', async () => {
    const old = { bestScores: { 'pagination-gap': 80 } };
    const { lastResetId } = await sync(mira, old);
    await post('/api/account/delete', mira);
    const again = await startSession(
      env.DB,
      { provider: 'github', id: 1, username: 'mira' },
      new Date(),
    );

    expect(await sync(again, { ...old, lastResetId })).toMatchObject({ bestScores: {} });
  });

  it('does not renew the session it just deleted', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 2 * 24 * 60 * 60 * 1000 });
    const response = await post('/api/account/delete', mira);

    expect(response.headers.get('Set-Cookie')).toMatch(/^__Host-session=; [^,]*$/);
  });
});

describe.each(['/api/progress', '/api/progress/reset'])('a day later, %s', (path) => {
  const body = { ...nothing, resetId: crypto.randomUUID() };

  it('renews the cookie along with the session, once a day', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 2 * 24 * 60 * 60 * 1000 });
    const renewed = await post(path, mira, body);
    expect(renewed.status).toBe(200);
    expect(renewed.headers.get('Set-Cookie')).toContain(`__Host-session=${mira};`);

    expect((await post(path, mira, body)).headers.has('Set-Cookie')).toBe(false);
  });
});

describe.each([
  '/api/progress',
  '/api/progress/reset',
  '/api/sign-out/everywhere',
  '/api/account/delete',
])('who may use %s', (path) => {
  it('refuses a request without a live session', async () => {
    expect((await post(path, 'made-up', nothing)).status).toBe(401);
    expect((await post(path, '', nothing)).status).toBe(401);
  });

  it('refuses a request from another site', async () => {
    expect((await post(path, mira, nothing, 'https://elsewhere.test')).status).toBe(403);
  });
});
