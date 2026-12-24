import type { Feedback } from '../../shared/feedback.ts';

/** Stops a flood from filling the database, or burying the messages worth reading. */
export const maxFeedbackPerDay = 100;

/** Saves what a visitor wrote, and answers false when today's limit is reached. */
export async function saveFeedback(
  db: D1Database,
  { kind, message, page }: Feedback,
  now: Date,
): Promise<boolean> {
  const dayAgo = new Date(now);
  dayAgo.setUTCDate(dayAgo.getUTCDate() - 1);
  // Counting inside the insert keeps messages sent at the same moment from slipping past the limit.
  const { results } = await db
    .prepare(
      `INSERT INTO feedback (id, kind, message, page, sent_at)
       SELECT ?1, ?2, ?3, ?4, ?5
       WHERE (SELECT COUNT(*) FROM feedback WHERE sent_at > ?6) < ?7
       RETURNING id`,
    )
    .bind(
      crypto.randomUUID(),
      kind,
      message,
      page,
      now.toISOString(),
      dayAgo.toISOString(),
      maxFeedbackPerDay,
    )
    .all();
  return results.length > 0;
}
