import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { adminTotalsSchema } from '../../shared/adminTotals.ts';
import worker from '../src/index.ts';
import { startSession } from '../src/sessions.ts';

const site = 'https://debuggery.test';
const adminId = 5550142;

const signIn = (id: number, day: string, username = `player-${id}`) =>
  startSession(env.DB, { provider: 'github', id, username }, new Date(`${day}T10:00:00Z`));

interface CrashRow {
  day: string;
  page: string;
  count: number;
}

const addCrashes = (rows: CrashRow[]) =>
  env.DB.batch(
    rows.map(({ day, page, count }) =>
      env.DB.prepare(
        `INSERT INTO crashes (day, version, place, name, message, page, count)
           VALUES (?, '0123456789ab', 'index-iMhuVw8i.js:12:3456', 'TypeError',
                   'Cannot read properties of undefined', ?, ?)`,
      ).bind(day, page, count),
    ),
  );

/** What the admin sees at noon on New Year's Eve, having signed up on the first of December. */
async function readTotals() {
  const token = await signIn(adminId, '2026-12-31');
  const response = await worker.fetch(
    new Request(`${site}/api/admin/totals`, { headers: { Cookie: `__Host-session=${token}` } }),
    { ...env, ADMINS: `github:${adminId}` },
  );
  expect(response.status).toBe(200);
  const text = await response.text();
  return { text, totals: adminTotalsSchema.parse(JSON.parse(text)) };
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-31T12:00:00Z') });
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  await env.DB.batch(
    ['players', 'play_counts', 'crashes'].map((table) => env.DB.prepare(`DELETE FROM ${table}`)),
  );
  await signIn(adminId, '2026-12-01');
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('GET /api/admin/totals', () => {
  it('counts the accounts, and the ones used in the last 7 and 30 days', async () => {
    await signIn(1, '2026-11-20');
    await signIn(2, '2026-12-10');
    await signIn(3, '2026-12-28');

    const { totals } = await readTotals();
    expect(totals.accounts).toMatchObject({ total: 4, usedIn7Days: 2, usedIn30Days: 3 });
  });

  it('counts the sign-ups of the last 30 days by day, the newest first', async () => {
    await signIn(1, '2026-12-01');
    await signIn(2, '2026-12-02');
    await signIn(3, '2026-12-28');
    await signIn(4, '2026-12-28');

    const { totals } = await readTotals();
    // Today is the 30th day, so the second is the first one that counts.
    expect(totals.accounts.signUps).toEqual([
      { day: '2026-12-28', count: 2 },
      { day: '2026-12-02', count: 1 },
    ]);
  });

  it('adds up the starts and solves of each item over all days', async () => {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO play_counts VALUES ('chunk', '2026-12-24', 2, 1)"),
      env.DB.prepare("INSERT INTO play_counts VALUES ('chunk', '2026-12-30', 3, 1)"),
      env.DB.prepare("INSERT INTO play_counts VALUES ('ticket-sale', '2026-12-30', 1, 0)"),
    ]);

    expect((await readTotals()).totals.plays).toEqual([
      { item: 'chunk', starts: 5, solves: 2 },
      { item: 'ticket-sale', starts: 1, solves: 0 },
    ]);
  });

  it('lists the crashes by day, the newest and most frequent first', async () => {
    await addCrashes([
      { day: '2026-12-29', page: '/', count: 9 },
      { day: '2026-12-30', page: '/problems', count: 1 },
      { day: '2026-12-30', page: '/dsa/stack', count: 4 },
    ]);

    const { crashes } = (await readTotals()).totals;
    expect(crashes.map(({ page }) => page)).toEqual(['/dsa/stack', '/problems', '/']);
    expect(crashes[0]).toEqual({
      day: '2026-12-30',
      page: '/dsa/stack',
      version: '0123456789ab',
      place: 'index-iMhuVw8i.js:12:3456',
      name: 'TypeError',
      message: 'Cannot read properties of undefined',
      count: 4,
    });
  });

  it('leaves out the oldest crashes when there are more than the page can use', async () => {
    const hundred = Array.from({ length: 100 }, (_, n) => ({
      day: '2026-12-30',
      page: `/problems/${n}`,
      count: 1,
    }));
    await addCrashes([{ day: '2026-12-29', page: '/', count: 9 }, ...hundred]);

    const { crashes } = (await readTotals()).totals;
    expect(crashes).toHaveLength(100);
    expect(crashes.map(({ page }) => page)).not.toContain('/');
  });

  it('says nothing about who anyone is', async () => {
    await signIn(7340921, '2026-12-28', 'mira-dev');
    await startSession(
      env.DB,
      { provider: 'google', id: '110169484474386276334', username: 'Sam' },
      new Date('2026-12-28T10:00:00Z'),
    );

    const { text } = await readTotals();
    expect(text).not.toMatch(/mira|7340921|Sam|1101694|player-|5550142/);
  });

  it('works on a site that nobody has used yet', async () => {
    const { totals } = await readTotals();

    expect(totals).toMatchObject({ plays: [], crashes: [] });
  });
});
