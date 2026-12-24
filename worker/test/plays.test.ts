import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';
import { maxPlaysPerDay } from '../src/playStore.ts';

const site = 'https://debuggery.test';
const catalog = { levels: ['pagination-gap'], problems: ['chunk'], blueprints: ['ticket-sale'] };
// The real file only exists after a build.
const assets = { fetch: async () => Response.json(catalog) } as unknown as Fetcher;

let visitors = 0;
/** Each call comes from an address of its own, unless the test names one. */
const send = (body: unknown, headers: Record<string, string> = {}) =>
  worker.fetch(
    new Request(`${site}/api/plays`, {
      method: 'POST',
      headers: { Origin: site, 'CF-Connecting-IP': `203.0.113.${(visitors += 1)}`, ...headers },
      body: JSON.stringify(body),
    }),
    { ...env, ASSETS: assets },
  );

const rowsOf = async (table: 'play_counts' | 'play_totals') =>
  (await env.DB.prepare(`SELECT * FROM ${table}`).all()).results;

let info: ReturnType<typeof vi.spyOn>;
let errors: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date('2027-01-05T23:59:00Z'), toFake: ['Date'] });
  await env.DB.prepare('DELETE FROM play_counts').run();
  info = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('POST /api/plays', () => {
  it('adds up the starts and solves of each item by day', async () => {
    expect((await send({ item: 'pagination-gap', event: 'start' })).status).toBe(204);
    await send({ item: 'pagination-gap', event: 'start' });
    await send({ item: 'pagination-gap', event: 'solve' });
    await send({ item: 'ticket-sale', event: 'start' });
    vi.setSystemTime(new Date('2027-01-06T00:01:00Z'));
    await send({ item: 'pagination-gap', event: 'start' });

    expect(await rowsOf('play_counts')).toEqual([
      { item: 'pagination-gap', day: '2027-01-05', starts: 2, solves: 1 },
      { item: 'ticket-sale', day: '2027-01-05', starts: 1, solves: 0 },
      { item: 'pagination-gap', day: '2027-01-06', starts: 1, solves: 0 },
    ]);
  });

  it('gives one line per item to whoever reads the database', async () => {
    await env.DB.exec(
      "INSERT INTO play_counts VALUES ('chunk', '2027-01-01', 2, 1), ('chunk', '2027-01-03', 1, 1), ('ticket-sale', '2027-01-02', 0, 1)",
    );
    expect(await rowsOf('play_totals')).toEqual([
      { item: 'chunk', starts: 3, solves: 2, percent_solved: 67, last_played: '2027-01-03' },
      {
        item: 'ticket-sale',
        starts: 0,
        solves: 1,
        percent_solved: null,
        last_played: '2027-01-02',
      },
    ]);
  });

  it('never logs what was played or by which address', async () => {
    const address = { 'CF-Connecting-IP': '198.51.100.7' };
    await send({ item: 'chunk', event: 'start' }, address);
    await send({ item: 'made-up', event: 'start' }, address);

    const lines = JSON.stringify([info.mock.calls, errors.mock.calls]);
    expect(lines).toContain('"status\\":204');
    expect(lines).toContain('"status\\":400');
    expect(lines).not.toMatch(/chunk|made-up|198\.51\.100\.7/);
  });

  it.each([
    ['something the site does not have', { item: 'made-up', event: 'start' }],
    ['an unknown event', { item: 'chunk', event: 'open' }],
    ['nothing', {}],
  ])('turns down %s', async (_what, body) => {
    expect((await send(body)).status).toBe(400);
    expect(await rowsOf('play_counts')).toEqual([]);
  });

  it('turns down a request from another site', async () => {
    const play = { item: 'chunk', event: 'start' };
    expect((await send(play, { Origin: 'https://example.com' })).status).toBe(403);
    expect(await rowsOf('play_counts')).toEqual([]);
  });

  it('stops one address that keeps sending, and nobody else', async () => {
    const play = { item: 'chunk', event: 'start' };
    const flooder = { 'CF-Connecting-IP': '198.51.100.8' };
    const statuses = [];
    for (let sent = 0; sent < 21; sent += 1) statuses.push((await send(play, flooder)).status);

    expect(statuses.filter((status) => status === 204)).toHaveLength(20);
    expect(statuses.at(-1)).toBe(429);
    expect((await send(play)).status).toBe(204);
  });

  it('stops counting an item once its day is full', async () => {
    await env.DB.prepare('INSERT INTO play_counts VALUES (?, ?, ?, 0)')
      .bind('chunk', '2027-01-05', maxPlaysPerDay)
      .run();
    await send({ item: 'chunk', event: 'start' });
    await send({ item: 'chunk', event: 'solve' });

    expect(await rowsOf('play_counts')).toEqual([
      { item: 'chunk', day: '2027-01-05', starts: maxPlaysPerDay, solves: 1 },
    ]);
  });
});
