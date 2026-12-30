import type { Play, PlayEvent } from '../../../shared/plays.ts';
import type { KeyValueStore } from '../storage/store.ts';
import { loadIds, saveIds } from '../storage/storedIds.ts';
import { sendPlay } from './sendPlay.ts';

/** What this browser has already counted, so that it never counts the same thing twice. */
export const countedKeys: Record<PlayEvent, string> = {
  start: 'debuggery.plays.started',
  solve: 'debuggery.plays.solved',
};

/** Counts the first real action in a Level, an Incident, a Problem or a Blueprint. */
export function countStart(store: KeyValueStore, item: string): void {
  countOnce(store, { item, event: 'start' });
}

/** Counts a solve, and the start as well if that was missed. */
export function countSolve(store: KeyValueStore, item: string): void {
  countStart(store, item);
  countOnce(store, { item, event: 'solve' });
}

function countOnce(store: KeyValueStore, play: Play): void {
  const key = countedKeys[play.event];
  const counted = loadIds(store, key);
  if (counted.includes(play.item)) return;
  // Noted before it's sent. A count that gets lost is better than one that's added twice.
  saveIds(store, key, [...counted, play.item]);
  void sendPlay(play);
}
