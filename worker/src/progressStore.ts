import type { ProgressUpdate, SavedProgress } from '../../shared/progress.ts';

/**
 * Adds a browser's progress to what's saved and returns the result. Nothing saved is ever
 * lowered or removed. Progress from before the player's last reset is left out, and the check
 * is part of each statement so that a reset at the same moment can't slip in between.
 */
export async function mergeProgress(
  db: D1Database,
  playerId: number,
  update: ProgressUpdate,
): Promise<SavedProgress> {
  const upToDate = 'players.github_id = ?1 AND (?2 IS NULL OR ?2 >= players.reset_count)';
  const add = (sql: string, items: unknown) =>
    db.prepare(sql).bind(playerId, update.resetCount, JSON.stringify(items));

  const results = await db.batch([
    add(
      `INSERT INTO best_scores (github_id, level_id, score)
       SELECT players.github_id, item.key, item.value
       FROM players, json_each(?3) AS item WHERE ${upToDate}
       ON CONFLICT DO UPDATE SET score = excluded.score WHERE excluded.score > score`,
      update.bestScores,
    ),
    add(
      `INSERT OR IGNORE INTO opened_galaxies (github_id, galaxy_id)
       SELECT players.github_id, item.value
       FROM players, json_each(?3) AS item WHERE ${upToDate}`,
      update.openedGalaxies,
    ),
    add(
      `INSERT OR IGNORE INTO solved_problems (github_id, problem_id)
       SELECT players.github_id, item.value
       FROM players, json_each(?3) AS item WHERE ${upToDate}`,
      update.solvedProblems,
    ),
    ...selectProgress(db, playerId),
  ]);
  return toSavedProgress(playerId, results.slice(3));
}

/**
 * Clears everything saved, and counts the reset so other browsers know to do the same. A browser
 * that never got the answer sends the same id again. That changes nothing, so whatever the player
 * has done since on another device is safe.
 */
export async function resetProgress(
  db: D1Database,
  playerId: number,
  resetId: string,
): Promise<SavedProgress> {
  const change = (sql: string) => db.prepare(sql).bind(playerId, resetId);
  const isNew = 'EXISTS (SELECT 1 FROM players WHERE github_id = ?1 AND last_reset_id IS NOT ?2)';
  const results = await db.batch([
    change(`DELETE FROM best_scores WHERE github_id = ?1 AND ${isNew}`),
    change(`DELETE FROM opened_galaxies WHERE github_id = ?1 AND ${isNew}`),
    change(`DELETE FROM solved_problems WHERE github_id = ?1 AND ${isNew}`),
    // Last, because it's what stops the reset from being new.
    change(
      `UPDATE players SET reset_count = reset_count + 1, last_reset_id = ?2
       WHERE github_id = ?1 AND last_reset_id IS NOT ?2`,
    ),
    ...selectProgress(db, playerId),
  ]);
  return toSavedProgress(playerId, results.slice(4));
}

function selectProgress(db: D1Database, playerId: number): D1PreparedStatement[] {
  return [
    'SELECT reset_count AS value FROM players WHERE github_id = ?',
    'SELECT level_id AS id, score AS value FROM best_scores WHERE github_id = ?',
    'SELECT galaxy_id AS id FROM opened_galaxies WHERE github_id = ?',
    'SELECT problem_id AS id FROM solved_problems WHERE github_id = ?',
  ].map((sql) => db.prepare(sql).bind(playerId));
}

function toSavedProgress(playerId: number, results: D1Result[]): SavedProgress {
  const [player, scores, galaxies, problems] = results.map(
    ({ results: rows }) => rows as { id: string; value: number }[],
  );
  return {
    playerId,
    resetCount: player?.[0]?.value ?? 0,
    bestScores: Object.fromEntries((scores ?? []).map(({ id, value }) => [id, value])),
    openedGalaxies: (galaxies ?? []).map(({ id }) => id),
    solvedProblems: (problems ?? []).map(({ id }) => id),
  };
}
