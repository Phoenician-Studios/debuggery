import summaries from 'virtual:level-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { LevelSummary } from '../levels/recording.ts';

/**
 * Every recorded Level, easiest first. Within a difficulty they follow `levels/order.json`.
 * `loadRecording` gets the rest of one.
 */
export const levels: readonly LevelSummary[] = summaries.toSorted(byDifficulty);

export function findLevel(id: string): LevelSummary | undefined {
  return levels.find((level) => level.id === id);
}

/** Where newcomers are sent: a short file and a bug that anyone who has used a list can follow. */
export const firstLevelId = 'pagination-gap';
