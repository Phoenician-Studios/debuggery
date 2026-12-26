import { useState } from 'react';
import type { BestScores, KeyValueStore } from './progress.ts';
import { loadIsScored, saveIsScored } from './scoredChoice.ts';

/** Whether the player plays for a score, and how to change that. */
export function useIsScored(store: KeyValueStore, bestScores: BestScores) {
  const [chosen, setChosen] = useState<boolean>();
  function choose(isScored: boolean) {
    setChosen(isScored);
    saveIsScored(store, isScored);
  }
  return [chosen ?? loadIsScored(store, bestScores), choose] as const;
}
