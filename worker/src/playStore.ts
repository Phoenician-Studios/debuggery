import type { Play } from '../../shared/plays.ts';

/** A day that reaches this was flooded, or the site has grown and the limit should too. */
export const maxPlaysPerDay = 500;

/** Counts a play. Once a day's count is full it stays as it is, so a script can only add so much. */
export async function addPlay(db: D1Database, { item, event }: Play, now: Date): Promise<void> {
  const day = now.toISOString().slice(0, 10);
  await db
    .prepare(
      `INSERT INTO play_counts (item, day, starts, solves) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT (item, day) DO UPDATE SET
         starts = MIN(starts + excluded.starts, ?5),
         solves = MIN(solves + excluded.solves, ?5)`,
    )
    .bind(item, day, Number(event === 'start'), Number(event === 'solve'), maxPlaysPerDay)
    .run();
}
