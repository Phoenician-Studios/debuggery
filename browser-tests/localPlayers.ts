import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import type { D1Database } from '@cloudflare/workers-types';
import type { BrowserContext } from '@playwright/test';
import { getPlatformProxy } from 'wrangler';

/** The database that `pnpm preview:api` uses on this machine. It can't reach a deployed one. */
export async function openLocalDatabase(): Promise<{ db: D1Database; close: () => Promise<void> }> {
  const { env, dispose } = await getPlatformProxy<{ DB: D1Database }>({
    configPath: fileURLToPath(new URL('../wrangler.jsonc', import.meta.url)),
    environment: 'dev',
    remoteBindings: false,
  });
  return { db: env.DB, close: dispose };
}

export async function addPlayer(db: D1Database, githubId: number): Promise<void> {
  const now = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO players (github_id, username, last_reset_id, signed_up_at, last_played_at)
       VALUES (?1, ?2, ?3, ?4, ?4)`,
    )
    .bind(githubId, `test-player-${githubId}`, crypto.randomUUID(), now)
    .run();
}

/** Gives a browser a session, as the API does once GitHub has said who the player is. */
export async function signIn(
  context: BrowserContext,
  db: D1Database,
  githubId: number,
): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await db
    .prepare('INSERT INTO sessions (token_hash, github_id, expires_at) VALUES (?, ?, ?)')
    .bind(createHash('sha256').update(token).digest('base64url'), githubId, tomorrow)
    .run();
  // Playwright only takes a secure cookie for an https address. Chromium sends it to localhost
  // without HTTPS too.
  await context.addCookies([
    {
      name: '__Host-session',
      value: token,
      url: 'https://localhost',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
}

export async function savedScores(
  db: D1Database,
  githubId: number,
): Promise<Record<string, number>> {
  const { results } = await db
    .prepare('SELECT level_id, score FROM best_scores WHERE github_id = ?')
    .bind(githubId)
    .all<{ level_id: string; score: number }>();
  return Object.fromEntries(results.map(({ level_id, score }) => [level_id, score]));
}

export async function savedProblems(db: D1Database, githubId: number): Promise<string[]> {
  const { results } = await db
    .prepare('SELECT problem_id FROM solved_problems WHERE github_id = ?')
    .bind(githubId)
    .all<{ problem_id: string }>();
  return results.map(({ problem_id }) => problem_id);
}

/** How many rows are left about a player, in the tables that name them. */
export async function rowsAbout(db: D1Database, githubId: number): Promise<number> {
  const count = (table: string) => `SELECT COUNT(*) AS count FROM ${table} WHERE github_id = ?1`;
  const { results } = await db
    .prepare(['players', 'sessions', 'best_scores'].map(count).join(' UNION ALL '))
    .bind(githubId)
    .all<{ count: number }>();
  return results.reduce((total, row) => total + row.count, 0);
}
