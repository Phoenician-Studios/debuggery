import { z } from 'zod';

/** What a player has done. The browser and the API send each other this shape. */
export const progressSchema = z.object({
  bestScores: z.record(z.string(), z.number().int().min(0).max(100)),
  /** Galaxies the player has earned a way into. */
  openedGalaxies: z.array(z.string()),
  solvedProblems: z.array(z.string()),
});

export type Progress = z.infer<typeof progressSchema>;

/** What a browser sends to `POST /api/progress`. */
export const progressUpdateSchema = progressSchema.extend({
  /**
   * The player's last reset when this browser last synced, or null if it never has. Once that's
   * out of date, what the browser sends is dropped.
   */
  lastResetId: z.string().nullable(),
});

export type ProgressUpdate = z.infer<typeof progressUpdateSchema>;

/** What a browser sends to `POST /api/progress/reset`. */
export const progressResetSchema = z.object({
  /** Made up when the player resets, and sent again if the answer never came. */
  resetId: z.uuid(),
});

/** What the API answers with: everything it has saved for the player. */
export const savedProgressSchema = progressSchema.extend({
  playerId: z.number().int(),
  /** Changes with each reset. A new account starts with one of its own. */
  lastResetId: z.string(),
});

export type SavedProgress = z.infer<typeof savedProgressSchema>;

/** Every id that progress can mention. The build writes it to `progress-catalog.json`. */
export const progressCatalogSchema = z.object({
  levels: z.array(z.string()),
  galaxies: z.array(z.string()),
  problems: z.array(z.string()),
});

export type ProgressCatalog = z.infer<typeof progressCatalogSchema>;

/** The ids in some progress that the site doesn't have. */
export function unknownIds(progress: Progress, catalog: ProgressCatalog): string[] {
  const missing = (ids: readonly string[], known: readonly string[]) =>
    ids.filter((id) => !known.includes(id));
  return [
    ...missing(Object.keys(progress.bestScores), catalog.levels),
    ...missing(progress.openedGalaxies, catalog.galaxies),
    ...missing(progress.solvedProblems, catalog.problems),
  ];
}
