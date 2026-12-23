import { randomToken, sha256 } from './tokens.ts';

const daysToSeconds = (days: number) => days * 24 * 60 * 60;

export const sessionSeconds = daysToSeconds(30);
/** How stale an expiry may get before it's moved, so that reading a session rarely writes. */
const renewAfterSeconds = daysToSeconds(1);

export interface Player {
  githubId: number;
  username: string;
}

export interface Session {
  player: Player;
  signedUpAt: string;
  /** True once the session has been used on a new day. */
  isDueRenewal: boolean;
}

const secondsAfter = (now: Date, seconds: number) =>
  new Date(now.getTime() + seconds * 1000).toISOString();

/** Saves who signed in and returns the token for their session cookie. */
export async function startSession(db: D1Database, player: Player, now: Date): Promise<string> {
  const token = randomToken();
  const today = now.toISOString();
  await db.batch([
    db
      .prepare(
        `INSERT INTO players (github_id, username, last_reset_id, signed_up_at, last_played_at)
         VALUES (?1, ?2, ?4, ?3, ?3)
         ON CONFLICT (github_id) DO UPDATE SET username = ?2, last_played_at = ?3`,
      )
      // A browser that remembers a deleted account has another id, so its old progress stays out.
      .bind(player.githubId, player.username, today, crypto.randomUUID()),
    db
      .prepare('DELETE FROM sessions WHERE github_id = ? AND expires_at <= ?')
      .bind(player.githubId, today),
    db
      .prepare('INSERT INTO sessions (token_hash, github_id, expires_at) VALUES (?, ?, ?)')
      .bind(await sha256(token), player.githubId, secondsAfter(now, sessionSeconds)),
  ]);
  return token;
}

export async function findSession(
  db: D1Database,
  token: string,
  now: Date,
): Promise<Session | null> {
  const row = await db
    .prepare(
      `SELECT players.github_id, players.username, players.signed_up_at, sessions.expires_at
       FROM sessions JOIN players USING (github_id)
       WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
    )
    .bind(await sha256(token), now.toISOString())
    .first<{ github_id: number; username: string; signed_up_at: string; expires_at: string }>();
  if (!row) return null;

  return {
    player: { githubId: row.github_id, username: row.username },
    signedUpAt: row.signed_up_at,
    isDueRenewal: row.expires_at < secondsAfter(now, sessionSeconds - renewAfterSeconds),
  };
}

/** Moves the expiry, and answers whether the session was still there to move. */
export async function renewSession(db: D1Database, token: string, now: Date): Promise<boolean> {
  const tokenHash = await sha256(token);
  const [session] = await db.batch([
    db
      .prepare('UPDATE sessions SET expires_at = ? WHERE token_hash = ? RETURNING github_id')
      .bind(secondsAfter(now, sessionSeconds), tokenHash),
    db
      .prepare(
        `UPDATE players SET last_played_at = ?
         WHERE github_id = (SELECT github_id FROM sessions WHERE token_hash = ?)`,
      )
      .bind(now.toISOString(), tokenHash),
  ]);
  return (session?.results.length ?? 0) > 0;
}

/** Deletes the player and everything saved about them, which signs them out everywhere. */
export async function deletePlayer(db: D1Database, githubId: number): Promise<void> {
  // Their sessions and progress go too: every other table deletes along with this row.
  await db.prepare('DELETE FROM players WHERE github_id = ?').bind(githubId).run();
}

export async function endSession(db: D1Database, token: string): Promise<void> {
  await db
    .prepare('DELETE FROM sessions WHERE token_hash = ?')
    .bind(await sha256(token))
    .run();
}
