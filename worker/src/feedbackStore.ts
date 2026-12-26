import {
  maxFeedbackShown,
  type FeedbackMessage,
  type HandledMark,
} from '../../shared/adminFeedback.ts';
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

/** The newest messages first. A lot of handled ones never push out one that's still open. */
export async function listFeedback(db: D1Database): Promise<FeedbackMessage[]> {
  const { results } = await db
    .prepare(
      `SELECT id, kind, message, page, sent_at AS sentAt, is_handled AS isHandled
       FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY is_handled ORDER BY sent_at DESC) AS place
             FROM feedback)
       WHERE place <= ? ORDER BY sent_at DESC`,
    )
    .bind(maxFeedbackShown)
    .all<Omit<FeedbackMessage, 'isHandled'> & { isHandled: number }>();
  return results.map((row) => ({ ...row, isHandled: row.isHandled === 1 }));
}

/** Marks a message as handled or not, and answers whether it was still there. */
export async function markFeedback(
  db: D1Database,
  { id, isHandled }: HandledMark,
): Promise<boolean> {
  const { results } = await db
    .prepare('UPDATE feedback SET is_handled = ? WHERE id = ? RETURNING id')
    .bind(Number(isHandled), id)
    .all();
  return results.length > 0;
}
