import { z } from 'zod/mini';
import type { KeyValueStore } from './bug-hunt/progress.ts';

const idsSchema = z.array(z.string());

/** A list of ids kept in the browser. Unreadable data counts as an empty list. */
export function loadIds(store: KeyValueStore, key: string): readonly string[] {
  try {
    const parsed = idsSchema.safeParse(JSON.parse(store.getItem(key) ?? '[]'));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

/** If storage is full or blocked, the list only lasts for this visit. */
export function saveIds(store: KeyValueStore, key: string, ids: readonly string[]): void {
  try {
    store.setItem(key, JSON.stringify(ids));
  } catch {
    // What's on the page is still right.
  }
}
