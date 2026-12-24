import type { Database } from './database.ts';
import type { Log } from './log.ts';

/** Long enough for anyone who asks about an old bill. */
export const keepYears = 3;

/** Deletes the sessions nobody has to keep any more. Runs every night. */
export async function cleanUp(db: Database, log: Log, today: string): Promise<void> {
  const deleted = await db.query(
    `delete from charging_sessions
     where started_at < $1::date - make_interval(years => $2)
     returning id`,
    [today, keepYears],
  );
  log.info('clean-up done', { keep_years: keepYears, deleted: deleted.length });
}
