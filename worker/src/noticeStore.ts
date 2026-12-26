/** The ids of the messages that no email has counted and no admin has handled. */
export async function findNewMessages(db: D1Database): Promise<string[]> {
  const { results } = await db
    .prepare('SELECT id FROM feedback WHERE is_announced = 0 AND is_handled = 0')
    .all<{ id: string }>();
  return results.map(({ id }) => id);
}

/**
 * Remembers that an email has counted these. It goes by id and not by time, because a message that
 * was sent before the others can still be saved after them.
 */
export async function markAnnounced(db: D1Database, ids: string[]): Promise<void> {
  await db
    .prepare('UPDATE feedback SET is_announced = 1 WHERE id IN (SELECT value FROM json_each(?))')
    .bind(JSON.stringify(ids))
    .run();
}
