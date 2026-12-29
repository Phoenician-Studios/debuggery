import type { KeyValueStore } from '../storage/store.ts';

const key = 'debuggery.current-path';

/** The id of the Path this browser is on, which can be one the site no longer has. */
export function loadCurrentPath(store: KeyValueStore): string | null {
  return store.getItem(key) || null;
}

/** Null leaves the Path. If storage is full or blocked, pages go by their own lists. */
export function saveCurrentPath(store: KeyValueStore, pathId: string | null): void {
  try {
    store.setItem(key, pathId ?? '');
  } catch {
    // The page of the Path still has the way on.
  }
}
