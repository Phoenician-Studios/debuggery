import { avatarOrDefault, type Profile } from '../../shared/profile.ts';
import type { Provider } from '../../shared/signIn.ts';
import type { Standing } from '../../shared/standing.ts';
import { idColumns, type Identity } from './provider.ts';
import { keepStanding } from './standingStore.ts';
import { randomToken, sha256 } from './tokens.ts';

const daysToSeconds = (days: number) => days * 24 * 60 * 60;

export const sessionSeconds = daysToSeconds(30);
/** How stale an expiry may get before it's moved, so that reading a session rarely writes. */
const renewAfterSeconds = daysToSeconds(1);

export interface Player {
  /** Their GitHub user id, or a made-up negative number if they sign in with Google (ADR 0043). */
  id: number;
  username: string;
}

export interface Session {
  player: Player;
  /** What they've chosen to be shown by. */
  profile: Profile;
  provider: Provider;
  /** The id their provider gives the account. Google's are too long for a number. */
  accountId: string;
  signedUpAt: string;
  /** What an admin lets the account do. */
  standing: Standing;
  /** True once the session has been used on a new day. */
  isDueRenewal: boolean;
}

const secondsAfter = (now: Date, seconds: number) =>
  new Date(now.getTime() + seconds * 1000).toISOString();

/** Saves who signed in and returns the token for their session cookie. */
export async function startSession(
  db: D1Database,
  { provider, id, username }: Identity,
  now: Date,
): Promise<string> {
  const token = randomToken();
  const idColumn = idColumns[provider];
  const playerId = provider === 'google' ? madeUpPlayerId() : id;
  const googleId = provider === 'google' ? id : null;
  const today = now.toISOString();
  await db.batch([
    db
      .prepare(
        `INSERT INTO players
           (github_id, google_id, username, last_reset_id, signed_up_at, last_played_at)
         VALUES (?1, ?5, ?2, ?4, ?3, ?3)
         ON CONFLICT (${idColumn}) DO UPDATE SET username = ?2, last_played_at = ?3`,
      )
      // A browser that remembers a deleted account has another id, so its old progress stays out.
      .bind(playerId, username, today, crypto.randomUUID(), googleId),
    db
      .prepare(
        `DELETE FROM sessions
         WHERE github_id = (SELECT github_id FROM players WHERE ${idColumn} = ?) AND expires_at <= ?`,
      )
      .bind(id, today),
    db
      .prepare(
        `INSERT INTO sessions (token_hash, github_id, expires_at)
         SELECT ?, github_id, ? FROM players WHERE ${idColumn} = ?`,
      )
      .bind(await sha256(token), secondsAfter(now, sessionSeconds), id),
  ]);
  return token;
}

/** 52 random bits, so that a JavaScript number holds it exactly. GitHub's ids are never negative. */
function madeUpPlayerId(): number {
  const [bits = 0n] = crypto.getRandomValues(new BigUint64Array(1));
  return -Number(bits >> 12n) - 1;
}

export async function findSession(
  db: D1Database,
  token: string,
  now: Date,
): Promise<Session | null> {
  const row = await db
    .prepare(
      `SELECT players.github_id, players.google_id, players.username, players.chosen_name,
              players.avatar, players.signed_up_at, players.standing, sessions.expires_at
       FROM sessions JOIN players USING (github_id)
       WHERE sessions.token_hash = ? AND sessions.expires_at > ?`,
    )
    .bind(await sha256(token), now.toISOString())
    .first<{
      github_id: number;
      google_id: string | null;
      username: string;
      chosen_name: string | null;
      avatar: string | null;
      signed_up_at: string;
      standing: Standing;
      expires_at: string;
    }>();
  if (!row) return null;

  return {
    player: { id: row.github_id, username: row.username },
    profile: { chosenName: row.chosen_name, avatar: avatarOrDefault(row.avatar) },
    provider: row.google_id === null ? 'github' : 'google',
    accountId: row.google_id ?? String(row.github_id),
    signedUpAt: row.signed_up_at,
    standing: row.standing,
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

/** Replaces the name and avatar the player had chosen. */
export async function saveProfile(
  db: D1Database,
  playerId: number,
  { chosenName, avatar }: Profile,
): Promise<void> {
  await db
    .prepare('UPDATE players SET chosen_name = ?, avatar = ? WHERE github_id = ?')
    .bind(chosenName, avatar, playerId)
    .run();
}

/**
 * Deletes the player and everything saved about them, which signs them out everywhere. Only a limit
 * that an admin set stays, under a key that doesn't say whose it is. Without a key it goes as well.
 */
export async function deletePlayer(
  db: D1Database,
  playerId: number,
  standingKey: string | null,
  now: Date,
): Promise<void> {
  await db.batch([
    ...(standingKey === null ? [] : [keepStanding(db, playerId, standingKey, now)]),
    // Their sessions and progress go too: every other table deletes along with this row.
    db.prepare('DELETE FROM players WHERE github_id = ?').bind(playerId),
  ]);
}

/** Signs the player out in every browser. Their account and progress stay. */
export async function endAllSessions(db: D1Database, playerId: number): Promise<void> {
  await db.prepare('DELETE FROM sessions WHERE github_id = ?').bind(playerId).run();
}

export async function endSession(db: D1Database, token: string): Promise<void> {
  await db
    .prepare('DELETE FROM sessions WHERE token_hash = ?')
    .bind(await sha256(token))
    .run();
}
