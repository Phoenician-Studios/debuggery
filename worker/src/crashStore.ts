import type { Crash } from '../../shared/crashes.ts';

/** More different crashes than this in a day means one very broken release, or a script. */
export const maxCrashesPerDay = 100;
/** By then we know it happens a lot. */
export const maxCountPerDay = 500;

/** Counts a crash. Once the day is full, new ones are dropped and the known ones still count. */
export async function addCrash(
  db: D1Database,
  { version, place, name, message, page }: Crash,
  now: Date,
): Promise<void> {
  const day = now.toISOString().slice(0, 10);
  const key = [day, version, place, name, message, page ?? '/'];
  await db.batch([
    db
      .prepare(
        `INSERT INTO crashes (day, version, place, name, message, page, count)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, 0
         WHERE (SELECT COUNT(*) FROM crashes WHERE day = ?1) < ?7
         ON CONFLICT DO NOTHING`,
      )
      .bind(...key, maxCrashesPerDay),
    db
      .prepare(
        `UPDATE crashes SET count = MIN(count + 1, ?7)
         WHERE day = ?1 AND version = ?2 AND place = ?3 AND name = ?4 AND message = ?5 AND page = ?6`,
      )
      .bind(...key, maxCountPerDay),
  ]);
}
