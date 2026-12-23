import type { Progress, ProgressCatalog } from '../../../shared/progress.ts';
import {
  bestScoresKey,
  loadBestScores,
  mergeBestScores,
  persistBestScores,
  type KeyValueStore,
} from '../bug-hunt/progress.ts';
import {
  loadTravelLog,
  persistTravelLog,
  travelLogKey,
  withUnlocked,
} from '../galaxy/travelLog.ts';
import { loadSolved, replaceSolved, solvedKey } from '../problems/notebook.ts';

const progressKeys = [bestScoresKey, travelLogKey, solvedKey];

/** Whether a change to this storage key changes progress. Null means everything was cleared. */
export function holdsProgress(storageKey: string | null): boolean {
  return storageKey === null || progressKeys.includes(storageKey);
}

export const noProgress: Progress = { bestScores: {}, openedGalaxies: [], solvedProblems: [] };

export function readProgress(store: KeyValueStore): Progress {
  return {
    bestScores: { ...loadBestScores(store) },
    openedGalaxies: [...loadTravelLog(store).unlockedIds],
    solvedProblems: [...loadSolved(store)],
  };
}

/** Makes the browser hold exactly this progress. Drafts and the admin view stay as they are. */
export function replaceProgress(store: KeyValueStore, progress: Progress): void {
  persistBestScores(store, progress.bestScores);
  persistTravelLog(store, { ...loadTravelLog(store), unlockedIds: progress.openedGalaxies });
  replaceSolved(store, progress.solvedProblems);
}

/** Adds to what the browser has, never lowering a score or locking a galaxy. */
export function addProgress(store: KeyValueStore, progress: Progress): void {
  const current = readProgress(store);
  replaceProgress(store, {
    bestScores: { ...mergeBestScores(current.bestScores, progress.bestScores) },
    openedGalaxies: [...withUnlocked(loadTravelLog(store), progress.openedGalaxies).unlockedIds],
    solvedProblems: [...new Set([...current.solvedProblems, ...progress.solvedProblems])],
  });
}

/**
 * Leaves out what the API would refuse, such as a score for a Level that has since been
 * removed. One old entry would otherwise stop everything else from being saved.
 */
export function onlyKnown(progress: Progress, catalog: ProgressCatalog): Progress {
  return {
    bestScores: Object.fromEntries(
      Object.entries(progress.bestScores).filter(
        ([id, score]) =>
          catalog.levels.includes(id) && Number.isInteger(score) && score >= 0 && score <= 100,
      ),
    ),
    openedGalaxies: progress.openedGalaxies.filter((id) => catalog.galaxies.includes(id)),
    solvedProblems: progress.solvedProblems.filter((id) => catalog.problems.includes(id)),
  };
}
