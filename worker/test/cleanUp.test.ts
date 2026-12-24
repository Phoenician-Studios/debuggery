import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';
import { startSession } from '../src/sessions.ts';

const now = new Date('2029-03-10T04:00:00Z');
const signIn = (githubId: number, date: string) =>
  startSession(env.DB, { githubId, username: `player-${githubId}` }, new Date(date));

const ids = async (table: 'players' | 'sessions' | 'best_scores') => {
  const { results } = await env.DB.prepare(`SELECT github_id FROM ${table} ORDER BY 1`).all();
  return results.map(({ github_id }) => github_id);
};

let log: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  await env.DB.prepare('DELETE FROM players').run();
  await env.DB.prepare('DELETE FROM feedback').run();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const logged = () => log.mock.calls.map(([line]: unknown[]) => JSON.parse(String(line)));

const runCleanUp = () =>
  worker.scheduled({ scheduledTime: now.getTime(), cron: '', noRetry: () => undefined }, env);

it('deletes players unused for two years, with their progress, and old sessions', async () => {
  await signIn(1, '2027-03-10T03:59:00Z');
  await signIn(2, '2027-03-10T04:01:00Z');
  await signIn(3, '2029-03-09T00:00:00Z');
  await env.DB.exec("INSERT INTO best_scores VALUES (1, 'a', 90), (2, 'a', 90)");
  await runCleanUp();

  expect(await ids('players')).toEqual([2, 3]);
  expect(await ids('best_scores')).toEqual([2]);
  expect(await ids('sessions')).toEqual([3]);
  expect(logged()).toContainEqual({
    event: 'clean-up',
    deletedPlayers: 1,
    deletedSessions: 2,
    deletedFeedback: 0,
    durationMs: expect.any(Number),
  });
});

it('deletes feedback a month after it got a ticket, and keeps what has none', async () => {
  await env.DB.exec(
    `INSERT INTO feedback (id, kind, message, sent_at, filed_at) VALUES
     ('old', 'idea', 'Hi', '2029-02-01', '2029-02-08T03:59:00.000Z'),
     ('recent', 'idea', 'Hi', '2029-02-01', '2029-02-08T04:01:00.000Z'),
     ('waiting', 'idea', 'Hi', '2028-01-01', NULL)`.replaceAll('\n', ' '),
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(null, { status: 503 })),
  );
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await runCleanUp();

  const { results } = await env.DB.prepare('SELECT id FROM feedback ORDER BY id').all();
  expect(results.map(({ id }) => id)).toEqual(['recent', 'waiting']);
  expect(logged()).toContainEqual(
    expect.objectContaining({ event: 'clean-up', deletedFeedback: 1 }),
  );
});

it('logs the failure and lets Cloudflare see it when the database is broken', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await env.DB.exec('ALTER TABLE sessions RENAME TO sessions_away');
  try {
    await expect(runCleanUp()).rejects.toThrow('no such table');
    expect(String(errors.mock.calls[0]?.[0])).toContain('"event":"clean-up"');
  } finally {
    await env.DB.exec('ALTER TABLE sessions_away RENAME TO sessions');
  }
});
