import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { depths, type Depth } from './depth.ts';

export const depthKey = 'debuggery.learn.depth';

/** The depth the reader chose last, or undefined when they want to see everything. */
export function readChosenDepth(store: KeyValueStore): Depth | undefined {
  const saved = store.getItem(depthKey);
  return depths.find((depth) => depth === saved);
}

export function saveChosenDepth(store: KeyValueStore, depth: Depth | undefined): void {
  store.setItem(depthKey, depth ?? 'all');
}
