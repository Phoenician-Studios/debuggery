import { firstOf7Days } from './days.ts';

/** The ids of the messages that no email has counted and no admin has handled. */
export async function findNewMessages(db: D1Database): Promise<string[]> {
  const { results } = await db
    .prepare('SELECT id FROM feedback WHERE is_announced = 0 AND is_handled = 0')
    .all<{ id: string }>();
  return results.map(({ id }) => id);
}

/** A day’s worth that stands out. A page of ours that stays open through a release causes a few. */
const manyRefusals = 100;

/** One account, on one day when we refused many of its requests. */
export interface RefusedDay {
  playerId: number;
  day: string;
}

/**
 * The accounts that an admin should look at: no email has counted them for that day, and nobody has
 * blocked them yet. It goes back as far as the order of the list in admin, so they're on top there.
 */
export async function findRefusedDays(db: D1Database, now: Date): Promise<RefusedDay[]> {
  const { results } = await db
    .prepare(
      `SELECT github_id AS playerId, day FROM refusals JOIN players USING (github_id)
       WHERE standing <> 'blocked' AND day >= ?1
       GROUP BY github_id, day HAVING SUM(count) >= ?2 AND MAX(is_announced) = 0`,
    )
    .bind(firstOf7Days(now), manyRefusals)
    .all<RefusedDay>();
  return results;
}

/**
 * Remembers that an email has counted these. Messages go by id and not by time, because one that
 * was sent before the others can still be saved after them.
 */
export async function markAnnounced(
  db: D1Database,
  messages: string[],
  refusedDays: RefusedDay[],
): Promise<void> {
  await db.batch([
    db
      .prepare('UPDATE feedback SET is_announced = 1 WHERE id IN (SELECT value FROM json_each(?))')
      .bind(JSON.stringify(messages)),
    db
      .prepare(
        `UPDATE refusals SET is_announced = 1 WHERE (github_id, day) IN
           (SELECT value ->> 'playerId', value ->> 'day' FROM json_each(?))`,
      )
      .bind(JSON.stringify(refusedDays)),
  ]);
}
