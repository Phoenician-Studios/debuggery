import { daysKept, yearsStandingKept } from '../../shared/retention.ts';

/** ADR 0006 and the privacy page both promise this. */
const yearsKept = 2;

export interface CleanUpResult {
  deletedPlayers: number;
  deletedSessions: number;
  deletedFeedback: number;
  deletedCrashes: number;
  deletedActivity: number;
  deletedRefusals: number;
  deletedStandings: number;
}

const yearsBefore = (now: Date, years: number) => {
  const earlier = new Date(now);
  earlier.setUTCFullYear(earlier.getUTCFullYear() - years);
  return earlier.toISOString();
};

/**
 * Deletes unused accounts and sessions that have run out, and feedback, crash counts, what accounts
 * did and the limits on deleted accounts once that's old.
 */
export async function cleanUp(db: D1Database, now: Date): Promise<CleanUpResult> {
  const oldestKept = new Date(now);
  oldestKept.setUTCDate(oldestKept.getUTCDate() - daysKept);
  const firstDayKept = oldestKept.toISOString().slice(0, 10);
  const [sessions, players, feedback, crashes, activity, refusals, standings] = await db.batch([
    db
      .prepare('DELETE FROM sessions WHERE expires_at <= ? RETURNING github_id')
      .bind(now.toISOString()),
    // Everything else about a player goes with their row.
    db
      .prepare('DELETE FROM players WHERE last_played_at <= ? RETURNING github_id')
      .bind(yearsBefore(now, yearsKept)),
    db
      .prepare('DELETE FROM feedback WHERE sent_at <= ? RETURNING id')
      .bind(oldestKept.toISOString()),
    db.prepare('DELETE FROM crashes WHERE day < ? RETURNING day').bind(firstDayKept),
    db.prepare('DELETE FROM activity WHERE at <= ?').bind(oldestKept.toISOString()),
    db.prepare('DELETE FROM refusals WHERE day < ?').bind(firstDayKept),
    db
      .prepare('DELETE FROM kept_standings WHERE deleted_at <= ?')
      .bind(yearsBefore(now, yearsStandingKept)),
  ]);
  return {
    deletedPlayers: players?.results.length ?? 0,
    deletedSessions: sessions?.results.length ?? 0,
    deletedFeedback: feedback?.results.length ?? 0,
    deletedCrashes: crashes?.results.length ?? 0,
    deletedActivity: activity?.meta.changes ?? 0,
    deletedRefusals: refusals?.meta.changes ?? 0,
    deletedStandings: standings?.meta.changes ?? 0,
  };
}
