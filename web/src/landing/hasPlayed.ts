import { loadBestScores } from '../best-scores/bestScores.ts';
import { answeredIds, loadMarks } from '../explain-it/selfMarks.ts';
import { loadChoice } from '../interview-plan/choice.ts';
import { loadRead } from '../lesson-links/readLessons.ts';
import { loadLastOpened } from '../player-progress/lastOpened.ts';
import { loadSolved } from '../problem-notebook/notebook.ts';
import type { ClearableStore } from '../storage/store.ts';

/** What the saved work of an incident, a review, a problem, a lab and an interview starts with. */
const workKeys = [
  'debuggery.incidents.',
  'debuggery.reviews.',
  'debuggery.problems.draft.',
  'debuggery.blueprints.',
  'debuggery.interviews.',
];

/**
 * Whether there's something to lead a player back to. Having only looked at a lesson doesn't count:
 * a search engine may have brought them, and they still haven't seen what this site is.
 *
 * Every page downloads this, so it only looks at whether work is saved. The code that reads the
 * work comes with the card that leads back to it.
 */
export function hasPlayed(store: ClearableStore): boolean {
  const lastOpened = loadLastOpened(store);
  return (
    (lastOpened !== undefined && lastOpened.kind !== 'lesson') ||
    loadChoice(store) !== null ||
    Object.keys(loadBestScores(store)).length > 0 ||
    loadSolved(store).length > 0 ||
    loadRead(store).length > 0 ||
    answeredIds(loadMarks(store)).length > 0 ||
    store.keys().some((key) => workKeys.some((start) => key.startsWith(start)))
  );
}
