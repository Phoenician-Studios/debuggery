import type { KeyValueStore } from '../storage/store.ts';
import { loadIds, saveIds } from '../storage/storedIds.ts';

const solvedKey = 'debuggery.blueprints.solved';

/** The Blueprints solved in this browser. They aren't saved to the player's account yet. */
export function loadSolvedBlueprints(store: KeyValueStore): readonly string[] {
  return loadIds(store, solvedKey);
}

export function saveSolvedBlueprint(store: KeyValueStore, blueprintId: string): void {
  saveIds(store, solvedKey, [...new Set(loadSolvedBlueprints(store)).add(blueprintId)]);
}
