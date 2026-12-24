import type { Feedback, FeedbackKind } from '../../shared/feedback.ts';

export interface SavedFeedback extends Feedback {
  id: string;
  sentAt: string;
}

/** Stops a flood from filling the database or burying us in tickets. */
export const maxFeedbackPerDay = 100;

/** Saves what a visitor wrote, or answers null when today's limit is reached. */
export async function saveFeedback(
  db: D1Database,
  feedback: Feedback,
  now: Date,
): Promise<SavedFeedback | null> {
  const saved = { ...feedback, id: crypto.randomUUID(), sentAt: now.toISOString() };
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
      saved.id,
      saved.kind,
      saved.message,
      saved.page,
      saved.sentAt,
      dayAgo.toISOString(),
      maxFeedbackPerDay,
    )
    .all();
  return results.length > 0 ? saved : null;
}

/** Feedback without a ticket that was sent before a given moment, oldest first. */
export async function findWaitingFeedback(
  db: D1Database,
  sentBefore: Date,
  limit: number,
): Promise<SavedFeedback[]> {
  const { results } = await db
    .prepare(
      `SELECT id, kind, message, page, sent_at FROM feedback
       WHERE filed_at IS NULL AND sent_at < ? ORDER BY sent_at LIMIT ?`,
    )
    .bind(sentBefore.toISOString(), limit)
    .all<{
      id: string;
      kind: FeedbackKind;
      message: string;
      page: string | null;
      sent_at: string;
    }>();
  return results.map(({ sent_at: sentAt, ...feedback }) => ({ ...feedback, sentAt }));
}

export async function markFiled(db: D1Database, id: string, now: Date): Promise<void> {
  await db
    .prepare('UPDATE feedback SET filed_at = ? WHERE id = ?')
    .bind(now.toISOString(), id)
    .run();
}
