import { loadChoice } from '../interview-plan/choice.ts';
import { loadCurrentPath } from '../paths/currentPath.ts';
import { loadLastOpened } from '../player-progress/lastOpened.ts';
import { readPlayerProgress } from '../player-progress/playerProgress.ts';
import type { ClearableStore } from '../storage/store.ts';

/** Whether something is opened, started or done, or there's an interview plan or a Path to go on with. */
export function hasSomethingToReset(store: ClearableStore): boolean {
  return (
    readPlayerProgress(store).hasAny ||
    loadChoice(store) !== null ||
    loadCurrentPath(store) !== null ||
    loadLastOpened(store) !== undefined
  );
}
