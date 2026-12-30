import type { BestScores } from '../best-scores/bestScores.ts';
import type { KeyValueStore } from '../storage/store.ts';
import { tellOthers, useSaved } from '../storage/useSaved.ts';
import { loadIsScored, saveIsScored } from './scoredChoice.ts';

/** Whether the player plays for a score, and how to change that. */
export function useIsScored(store: KeyValueStore, bestScores: BestScores) {
  const isScored = useSaved(store, (saved) => loadIsScored(saved, bestScores));
  function choose(chosen: boolean) {
    saveIsScored(store, chosen);
    tellOthers();
  }
  return [isScored, choose] as const;
}
