import { practicedScore, type BestScores } from '../best-scores/bestScores.ts';
import type { KeyValueStore } from '../storage/store.ts';

export const scoredChoiceKey = 'debuggery.bug-hunt.scored';

/**
 * Whether Levels are played for a score. Until the player chooses, someone new practices, and
 * someone who already has scores goes on collecting them.
 */
export function loadIsScored(store: KeyValueStore, bestScores: BestScores): boolean {
  const saved = store.getItem(scoredChoiceKey);
  if (saved === 'yes' || saved === 'no') return saved === 'yes';
  return Object.values(bestScores).some((score) => score > practicedScore);
}

/** Playing for a score comes after the first solved bug, so that a first visit has one choice less. */
export function offersScore(isScored: boolean, bestScores: BestScores): boolean {
  return isScored || Object.keys(bestScores).length > 0;
}

/** If storage is full or blocked, the choice only lasts for this visit. */
export function saveIsScored(store: KeyValueStore, isScored: boolean): void {
  try {
    store.setItem(scoredChoiceKey, isScored ? 'yes' : 'no');
  } catch {
    // The page already goes by the new choice.
  }
}
