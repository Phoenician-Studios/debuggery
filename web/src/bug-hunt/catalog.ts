import summaries from 'virtual:level-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { LevelSummary } from '../levels/recording.ts';

/** Every recorded Level, easiest first. `loadRecording` gets the rest of one. */
export const levels: readonly LevelSummary[] = [...summaries].sort(
  (a, b) => byDifficulty(a, b) || a.title.localeCompare(b.title),
);

export function findLevel(id: string): LevelSummary | undefined {
  return levels.find((level) => level.id === id);
}

/** Where newcomers are sent: a short file and a bug that anyone who has used a list can follow. */
export const firstLevelId = 'pagination-gap';
