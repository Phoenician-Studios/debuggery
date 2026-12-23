import { z } from 'zod';
import type { KeyValueStore } from '../bug-hunt/progress.ts';

export const solvedKey = 'debuggery.problems.solved';
const draftKey = (problemId: string) => `debuggery.problems.draft.${problemId}`;
const solvedSchema = z.array(z.string());

/** The problems this browser has seen solved. Unreadable data counts as none. */
export function loadSolved(store: KeyValueStore): readonly string[] {
  try {
    const parsed = solvedSchema.safeParse(JSON.parse(store.getItem(solvedKey) ?? '[]'));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function saveSolved(store: KeyValueStore, problemId: string): void {
  // Read again first, because another tab may have solved something since.
  const solved = new Set(loadSolved(store)).add(problemId);
  save(store, solvedKey, JSON.stringify([...solved]));
}

/** Sets which problems are solved, when they come from the player's account or were reset. */
export function replaceSolved(store: KeyValueStore, problemIds: readonly string[]): void {
  save(store, solvedKey, JSON.stringify(problemIds));
}

/** The code the player last had in the editor, or null if they haven't changed any. */
export function loadDraft(store: KeyValueStore, problemId: string): string | null {
  try {
    return store.getItem(draftKey(problemId));
  } catch {
    return null;
  }
}

export function saveDraft(store: KeyValueStore, problemId: string, code: string): void {
  save(store, draftKey(problemId), code);
}

/** If storage is full or blocked, the work only lasts for this visit. */
function save(store: KeyValueStore, key: string, value: string): void {
  try {
    store.setItem(key, value);
  } catch {
    // What's on the page is still right.
  }
}
