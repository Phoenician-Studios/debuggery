import type { RefusalReason } from '../../shared/adminAccounts.ts';

/** Enough to stand out. Past it nothing is written, so a flood can't wear out the database. */
export const maxRefusalsPerDay = 1_000;

/** Adds one to the requests we refused an account today, for this reason. */
export async function addRefusal(
  db: D1Database,
  playerId: number,
  reason: RefusalReason,
  now: Date,
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO refusals (github_id, day, reason, count) VALUES (?1, ?2, ?3, 1)
       ON CONFLICT (github_id, day, reason) DO UPDATE SET count = count + 1 WHERE count < ?4`,
    )
    .bind(playerId, now.toISOString().slice(0, 10), reason, maxRefusalsPerDay)
    .run();
}
