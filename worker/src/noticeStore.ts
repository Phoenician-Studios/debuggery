export interface NewMessages {
  count: number;
  /** When the last of them was sent. */
  newestSentAt: string;
}

/** The messages that no notice has counted, or null when there are none. */
export async function findNewMessages(db: D1Database): Promise<NewMessages | null> {
  const row = await db
    .prepare(
      `SELECT COUNT(*) AS count, MAX(sent_at) AS newestSentAt
       FROM feedback
       WHERE is_handled = 0
         AND sent_at > COALESCE((SELECT announced_up_to FROM inbox_notice), '')`,
    )
    .first<{ count: number; newestSentAt: string | null }>();
  return row?.newestSentAt ? { count: row.count, newestSentAt: row.newestSentAt } : null;
}

/** Remembers that a notice has counted these. */
export async function markAnnounced(db: D1Database, { newestSentAt }: NewMessages): Promise<void> {
  await db
    .prepare(
      `INSERT INTO inbox_notice (id, announced_up_to) VALUES (1, ?1)
       ON CONFLICT (id) DO UPDATE SET announced_up_to = ?1`,
    )
    .bind(newestSentAt)
    .run();
}
