/** What no email has counted yet and no admin has dealt with. */
export interface NewMessages {
  feedbackIds: string[];
  ticketNumbers: string[];
}

export async function findNewMessages(db: D1Database): Promise<NewMessages> {
  const [feedback, tickets] = await db.batch<{ id: string }>([
    db.prepare('SELECT id FROM feedback WHERE is_announced = 0 AND is_handled = 0'),
    db.prepare(
      "SELECT number AS id FROM support_tickets WHERE is_announced = 0 AND state = 'open'",
    ),
  ]);
  return { feedbackIds: idsIn(feedback), ticketNumbers: idsIn(tickets) };
}

const idsIn = (found?: D1Result<{ id: string }>) => (found?.results ?? []).map(({ id }) => id);

/**
 * Remembers that an email has counted these. It goes by id and not by time, because a message that
 * was sent before the others can still be saved after them.
 */
export async function markAnnounced(
  db: D1Database,
  { feedbackIds, ticketNumbers }: NewMessages,
): Promise<void> {
  await db.batch([
    db
      .prepare('UPDATE feedback SET is_announced = 1 WHERE id IN (SELECT value FROM json_each(?))')
      .bind(JSON.stringify(feedbackIds)),
    db
      .prepare(
        `UPDATE support_tickets SET is_announced = 1
         WHERE number IN (SELECT value FROM json_each(?))`,
      )
      .bind(JSON.stringify(ticketNumbers)),
  ]);
}
