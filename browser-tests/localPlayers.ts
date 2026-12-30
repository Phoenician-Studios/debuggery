import { createHash, randomBytes } from 'node:crypto';
import type { BrowserContext } from '@playwright/test';

/** Runs one statement and gives its rows, each a list of values in the order they were selected. */
export type LocalDatabase = (
  sql: string,
  ...params: (string | number)[]
) => Promise<(string | number)[][]>;

/**
 * The database behind `pnpm preview:api`, through the API that Wrangler has for looking at local
 * data. Opening the file here as well would sometimes find it locked by the server, or lock the
 * server out. https://developers.cloudflare.com/workers/local-development/local-explorer/
 *
 * An answer takes milliseconds. If none ever came, the test would only say that its own time ran
 * out, so a call that takes longer than `timeLimit` milliseconds fails and names its statement.
 */
export async function openLocalDatabase(site: string, timeLimit = 5_000): Promise<LocalDatabase> {
  const databases = new URL('/cdn-cgi/local/explorer/api/d1/database', site).href;

  async function ask<Result>(what: string, url: string, init?: RequestInit): Promise<Result> {
    try {
      const signal = AbortSignal.timeout(timeLimit);
      return await answer<Result>(await fetch(url, { ...init, signal }));
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'TimeoutError')) throw error;
      throw new Error(`The local database gave no answer within ${timeLimit} ms to: ${what}`, {
        cause: error,
      });
    }
  }

  const [database] = await ask<{ uuid: string }[]>('which databases are there', databases);
  if (!database) throw new Error(`${site} has no local database.`);
  return async (sql, ...params) => {
    const [result] = await ask<{ results: { rows: (string | number)[][] } }[]>(
      sql,
      `${databases}/${database.uuid}/raw`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql, params: params.map(String) }),
      },
    );
    return result?.results.rows ?? [];
  };
}

async function answer<Result>(response: Response): Promise<Result> {
  if (!response.ok) {
    throw new Error(`The local database answered ${response.status}: ${await response.text()}`);
  }
  return ((await response.json()) as { result: Result }).result;
}

export async function addPlayer(db: LocalDatabase, githubId: number): Promise<void> {
  const now = new Date().toISOString();
  await db(
    `INSERT INTO players (github_id, username, last_reset_id, signed_up_at, last_played_at)
     VALUES (?1, ?2, ?3, ?4, ?4)`,
    githubId,
    `test-player-${githubId}`,
    crypto.randomUUID(),
    now,
  );
}

export async function removePlayer(db: LocalDatabase, githubId: number): Promise<void> {
  await db('DELETE FROM players WHERE github_id = ?', githubId);
}

/** Gives a browser a session, as the API does once GitHub has said who the player is. */
export async function signIn(
  context: BrowserContext,
  db: LocalDatabase,
  githubId: number,
): Promise<void> {
  const token = randomBytes(32).toString('base64url');
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await db(
    'INSERT INTO sessions (token_hash, github_id, expires_at) VALUES (?, ?, ?)',
    createHash('sha256').update(token).digest('base64url'),
    githubId,
    tomorrow,
  );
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
  db: LocalDatabase,
  githubId: number,
): Promise<Record<string, number>> {
  const rows = await db('SELECT level_id, score FROM best_scores WHERE github_id = ?', githubId);
  return Object.fromEntries(rows.map(([levelId, score]) => [levelId, Number(score)]));
}

export async function savedProblems(db: LocalDatabase, githubId: number): Promise<string[]> {
  const rows = await db('SELECT problem_id FROM solved_problems WHERE github_id = ?', githubId);
  return rows.map(([problemId]) => String(problemId));
}

/** How many rows are left about a player, in the tables that name them. */
export async function rowsAbout(db: LocalDatabase, githubId: number): Promise<number> {
  const count = (table: string) => `SELECT COUNT(*) FROM ${table} WHERE github_id = ?1`;
  const tables = ['players', 'sessions', 'best_scores', 'solved_problems'];
  const rows = await db(tables.map(count).join(' UNION ALL '), githubId);
  return rows.reduce((total, [left]) => total + Number(left), 0);
}
