/** ADR 0006 and the privacy page both promise this. */
const yearsKept = 2;

export interface CleanUpResult {
  deletedPlayers: number;
  deletedSessions: number;
}

/** Deletes accounts nobody has used for two years, and sessions that have run out. */
export async function cleanUp(db: D1Database, now: Date): Promise<CleanUpResult> {
  const cutOff = new Date(now);
  cutOff.setUTCFullYear(cutOff.getUTCFullYear() - yearsKept);
  const [sessions, players] = await db.batch<{ github_id: number }>([
    db
      .prepare('DELETE FROM sessions WHERE expires_at <= ? RETURNING github_id')
      .bind(now.toISOString()),
    // Everything else about a player goes with their row.
    db
      .prepare('DELETE FROM players WHERE last_played_at <= ? RETURNING github_id')
      .bind(cutOff.toISOString()),
  ]);
  return {
    deletedPlayers: players?.results.length ?? 0,
    deletedSessions: sessions?.results.length ?? 0,
  };
}
