import type { ClearableStore } from '../bug-hunt/progress.ts';
import { loadLastOpened } from '../player-progress/lastOpened.ts';
import { readPlayerProgress } from '../player-progress/playerProgress.ts';

/**
 * Whether there's something to lead a player back to. Having only looked at a lesson doesn't count:
 * a search engine may have brought them, and they still haven't seen what this site is.
 */
export function hasPlayed(store: ClearableStore): boolean {
  const lastOpened = loadLastOpened(store);
  return (
    (lastOpened !== undefined && lastOpened.kind !== 'lesson') ||
    readPlayerProgress(store).hasSomethingToReset
  );
}
