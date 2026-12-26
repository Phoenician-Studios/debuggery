import type { ClearableStore, KeyValueStore } from '../bug-hunt/progress.ts';
import { loadIds, saveIds } from '../storedIds.ts';

export const solvedKey = 'debuggery.problems.solved';
const lastEditedKey = 'debuggery.problems.lastEdited';
const draftPrefix = 'debuggery.problems.draft.';
const draftKey = (problemId: string) => draftPrefix + problemId;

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
  return readItem(store, draftKey(problemId));
}

/** The problem whose code the player changed last, or null if they haven't changed any. */
export function loadLastEdited(store: KeyValueStore): string | null {
  return readItem(store, lastEditedKey);
}

/** If storage is full or blocked, the code only lasts for this visit. */
export function saveDraft(store: KeyValueStore, problemId: string, code: string): void {
  try {
    store.setItem(draftKey(problemId), code);
    store.setItem(lastEditedKey, problemId);
  } catch {
    // What's on the page is still right.
  }
}

/** The Problems the player has written code for, even the ones that have left the site since. */
export function draftedIds(store: ClearableStore): string[] {
  return draftKeys(store).map((key) => key.slice(draftPrefix.length));
}

export function hasDrafts(store: ClearableStore): boolean {
  return draftKeys(store).length > 0;
}

export function forgetDrafts(store: ClearableStore): void {
  for (const key of [lastEditedKey, ...draftKeys(store)]) store.removeItem(key);
}

function draftKeys(store: ClearableStore): string[] {
  return store.keys().filter((key) => key.startsWith(draftPrefix));
}

function readItem(store: KeyValueStore, key: string): string | null {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}
