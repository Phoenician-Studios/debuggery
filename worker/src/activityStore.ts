import type { Play } from '../../shared/plays.ts';

/** Keeps when an account first started or solved something. Doing it again changes nothing. */
export async function addActivity(
  db: D1Database,
  playerId: number,
  { item, event }: Play,
  now: Date,
): Promise<void> {
  await db
    .prepare('INSERT OR IGNORE INTO activity (github_id, item, event, at) VALUES (?, ?, ?, ?)')
    .bind(playerId, item, event, now.toISOString())
    .run();
}
