import { adminTotalsSchema, maxCrashesShown, type AdminTotals } from '../../shared/adminTotals.ts';

const daysBefore = (now: Date, days: number) =>
  new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();

/** Adds up what the database knows about how the site is used. It never reads who anyone is. */
export async function readTotals(db: D1Database, now: Date): Promise<AdminTotals> {
  const [accounts, signUps, plays, crashes] = await db.batch<Record<string, unknown>>([
    db
      .prepare(
        `SELECT COUNT(*) AS total,
                COUNT(*) FILTER (WHERE last_played_at > ?1) AS usedIn7Days,
                COUNT(*) FILTER (WHERE last_played_at > ?2) AS usedIn30Days
         FROM players`,
      )
      .bind(daysBefore(now, 7), daysBefore(now, 30)),
    db
      .prepare(
        `SELECT substr(signed_up_at, 1, 10) AS day, COUNT(*) AS count
         FROM players WHERE signed_up_at >= ? GROUP BY day ORDER BY day DESC`,
      )
      // Today is one of the 30 days.
      .bind(daysBefore(now, 29).slice(0, 10)),
    db.prepare('SELECT item, starts, solves FROM play_totals'),
    db
      .prepare(
        `SELECT day, page, version, place, name, message, count
         FROM crashes ORDER BY day DESC, count DESC LIMIT ?`,
      )
      .bind(maxCrashesShown),
  ]);
  return adminTotalsSchema.parse({
    accounts: { ...accounts?.results[0], signUps: signUps?.results },
    plays: plays?.results,
    crashes: crashes?.results,
  });
}
