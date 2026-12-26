import type { KeyValueStore } from '../bug-hunt/progress.ts';
import type { ItemId } from '../interview-plan/planItems.ts';
import { readProgress } from '../progress-sync/browserProgress.ts';

export const declinedKey = 'debuggery.sign-in-declined';

/** By then there's something to lose, and the player knows what the site is. */
const solvedBeforeAsking = 3;

/**
 * Whether it's time to say that signing in saves progress. Only what an account keeps counts. The
 * one that was just solved may not be in the store yet.
 */
export function isTimeToInvite(store: KeyValueStore, currentId: ItemId): boolean {
  if (hasDeclined(store)) return false;
  const { bestScores, solvedProblems } = readProgress(store);
  const justSolved = currentId.slice(currentId.indexOf(':') + 1);
  const solved = new Set([...Object.keys(bestScores), ...solvedProblems, justSolved]);
  return solved.size >= solvedBeforeAsking;
}

function hasDeclined(store: KeyValueStore): boolean {
  try {
    return store.getItem(declinedKey) !== null;
  } catch {
    return false;
  }
}

/** If storage is full or blocked, it only lasts for this visit. */
export function saveDeclined(store: KeyValueStore): void {
  try {
    store.setItem(declinedKey, 'yes');
  } catch {
    // The invitation on this page is gone already.
  }
}
