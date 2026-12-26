import { daysKept } from '../../shared/retention.ts';

/** ADR 0006 and the privacy page both promise this. */
const yearsKept = 2;

export interface CleanUpResult {
  deletedPlayers: number;
  deletedSessions: number;
  deletedFeedback: number;
  deletedSupportTickets: number;
  deletedCrashes: number;
}

/** Deletes unused accounts, sessions that have run out, and old messages and crash counts. */
export async function cleanUp(db: D1Database, now: Date): Promise<CleanUpResult> {
  const cutOff = new Date(now);
  cutOff.setUTCFullYear(cutOff.getUTCFullYear() - yearsKept);
  const oldestKept = new Date(now);
  oldestKept.setUTCDate(oldestKept.getUTCDate() - daysKept);
  const [sessions, players, feedback, tickets, crashes] = await db.batch([
    db
      .prepare('DELETE FROM sessions WHERE expires_at <= ? RETURNING github_id')
      .bind(now.toISOString()),
    // Everything else about a player goes with their row.
    db
      .prepare('DELETE FROM players WHERE last_played_at <= ? RETURNING github_id')
      .bind(cutOff.toISOString()),
    db
      .prepare('DELETE FROM feedback WHERE sent_at <= ? RETURNING id')
      .bind(oldestKept.toISOString()),
    db
      .prepare('DELETE FROM support_tickets WHERE last_message_at <= ? RETURNING number')
      .bind(oldestKept.toISOString()),
    db
      .prepare('DELETE FROM crashes WHERE day < ? RETURNING day')
      .bind(oldestKept.toISOString().slice(0, 10)),
  ]);
  return {
    deletedPlayers: players?.results.length ?? 0,
    deletedSessions: sessions?.results.length ?? 0,
    deletedFeedback: feedback?.results.length ?? 0,
    deletedSupportTickets: tickets?.results.length ?? 0,
    deletedCrashes: crashes?.results.length ?? 0,
  };
}
