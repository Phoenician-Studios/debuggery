import { env } from 'cloudflare:workers';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import worker from '../src/index.ts';
import { startSession } from '../src/sessions.ts';

const now = new Date('2029-03-10T04:00:00Z');
const signIn = (id: number, date: string) =>
  startSession(env.DB, { provider: 'github', id, username: `player-${id}` }, new Date(date));

const ids = async (table: 'players' | 'sessions' | 'best_scores') => {
  const { results } = await env.DB.prepare(`SELECT github_id FROM ${table} ORDER BY 1`).all();
  return results.map(({ github_id }) => github_id);
};

let log: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  await env.DB.prepare('DELETE FROM players').run();
  await env.DB.prepare('DELETE FROM feedback').run();
  await env.DB.prepare('DELETE FROM crashes').run();
  await env.DB.prepare('DELETE FROM support_tickets').run();
});

afterEach(() => {
  vi.restoreAllMocks();
});

const runCleanUp = () =>
  worker.scheduled(
    { scheduledTime: now.getTime(), cron: '17 9 * * *', noRetry: () => undefined },
    env,
  );

it('deletes players unused for two years, with their progress, and old sessions', async () => {
  await signIn(1, '2027-03-10T03:59:00Z');
  await signIn(2, '2027-03-10T04:01:00Z');
  await signIn(3, '2029-03-09T00:00:00Z');
  await env.DB.exec("INSERT INTO best_scores VALUES (1, 'a', 90), (2, 'a', 90)");
  await runCleanUp();

  expect(await ids('players')).toEqual([2, 3]);
  expect(await ids('best_scores')).toEqual([2]);
  expect(await ids('sessions')).toEqual([3]);
  expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toEqual({
    event: 'clean-up',
    deletedPlayers: 1,
    deletedSessions: 2,
    deletedFeedback: 0,
    deletedSupportTickets: 0,
    deletedCrashes: 0,
    durationMs: expect.any(Number),
  });
});

it('deletes feedback 90 days after it was sent', async () => {
  await env.DB.exec(
    "INSERT INTO feedback (id, kind, message, sent_at) VALUES ('old', 'idea', 'Hi', '2028-12-10T03:59:00.000Z'), ('recent', 'idea', 'Hi', '2028-12-10T04:01:00.000Z')",
  );
  await runCleanUp();

  const { results } = await env.DB.prepare('SELECT id FROM feedback').all();
  expect(results).toEqual([{ id: 'recent' }]);
  expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toMatchObject({ deletedFeedback: 1 });
});

it('deletes a support ticket 90 days after its last message, whatever its state', async () => {
  const insert = env.DB.prepare(
    `INSERT INTO support_tickets (number, email, message, state, sent_at, last_message_at)
     VALUES (?1, 'a@example.com', 'Hi', ?2, '2028-11-01T00:00:00.000Z', ?3)`,
  );
  await env.DB.batch([
    insert.bind('old', 'open', '2028-12-10T03:59:00.000Z'),
    insert.bind('recent', 'closed', '2028-12-10T04:01:00.000Z'),
  ]);
  await runCleanUp();

  const { results } = await env.DB.prepare('SELECT number FROM support_tickets').all();
  expect(results).toEqual([{ number: 'recent' }]);
  expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toMatchObject({ deletedSupportTickets: 1 });
});

it('deletes crash counts after 90 days', async () => {
  await env.DB.exec(
    "INSERT INTO crashes (day, version, place, name, message, page) VALUES ('2028-12-09', 'local', 'a.js:1:1', 'Error', '', '/'), ('2028-12-10', 'local', 'a.js:1:1', 'Error', '', '/')",
  );
  await runCleanUp();

  const { results } = await env.DB.prepare('SELECT day FROM crashes').all();
  expect(results).toEqual([{ day: '2028-12-10' }]);
  expect(JSON.parse(String(log.mock.calls[0]?.[0]))).toMatchObject({ deletedCrashes: 1 });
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
