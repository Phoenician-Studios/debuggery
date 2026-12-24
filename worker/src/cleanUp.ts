/** ADR 0006 and the privacy page both promise this. */
const yearsKept = 2;
/** ADR 0024 and the privacy page promise this one. By then the ticket has everything. */
const filedFeedbackDaysKept = 30;

export interface CleanUpResult {
  deletedPlayers: number;
  deletedSessions: number;
  deletedFeedback: number;
}

/** Deletes unused accounts, sessions that have run out and feedback that's safely in Jira. */
export async function cleanUp(db: D1Database, now: Date): Promise<CleanUpResult> {
  const cutOff = new Date(now);
  cutOff.setUTCFullYear(cutOff.getUTCFullYear() - yearsKept);
  const feedbackCutOff = new Date(now);
  feedbackCutOff.setUTCDate(feedbackCutOff.getUTCDate() - filedFeedbackDaysKept);
  const [sessions, players, feedback] = await db.batch([
    db
      .prepare('DELETE FROM sessions WHERE expires_at <= ? RETURNING github_id')
      .bind(now.toISOString()),
    // Everything else about a player goes with their row.
    db
      .prepare('DELETE FROM players WHERE last_played_at <= ? RETURNING github_id')
      .bind(cutOff.toISOString()),
    db
      .prepare('DELETE FROM feedback WHERE filed_at <= ? RETURNING id')
      .bind(feedbackCutOff.toISOString()),
  ]);
  return {
    deletedPlayers: players?.results.length ?? 0,
    deletedSessions: sessions?.results.length ?? 0,
    deletedFeedback: feedback?.results.length ?? 0,
  };
}
