import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { loadIds, saveIds } from '../storedIds.ts';

export const solvedKey = 'debuggery.problems.solved';
const draftKey = (problemId: string) => `debuggery.problems.draft.${problemId}`;

/** The problems this browser has seen solved. */
export function loadSolved(store: KeyValueStore): readonly string[] {
  return loadIds(store, solvedKey);
}

export function saveSolved(store: KeyValueStore, problemId: string): void {
  // Read again first, because another tab may have solved something since.
  replaceSolved(store, [...new Set(loadSolved(store)).add(problemId)]);
}

/** Sets which problems are solved, when they come from the player's account or were reset. */
export function replaceSolved(store: KeyValueStore, problemIds: readonly string[]): void {
  saveIds(store, solvedKey, problemIds);
}

/** The code the player last had in the editor, or null if they haven't changed any. */
export function loadDraft(store: KeyValueStore, problemId: string): string | null {
  try {
    return store.getItem(draftKey(problemId));
  } catch {
    return null;
  }
}

/** If storage is full or blocked, the code only lasts for this visit. */
export function saveDraft(store: KeyValueStore, problemId: string, code: string): void {
  try {
    store.setItem(draftKey(problemId), code);
  } catch {
    // What's on the page is still right.
  }
}
