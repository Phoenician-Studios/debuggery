import type { ClearableStore } from '../bug-hunt/progress.ts';
import { readPlayerProgress } from '../player-progress/playerProgress.ts';
import {
  bugHunt,
  codeReview,
  incidentRoom,
  problemSet,
  type Section,
} from '../progress/sections.ts';
import { countOf, sharesOf, type Count, type Share } from '../progress/shares.ts';

export interface SolvedKind extends Count, Pick<Section, 'title' | 'href' | 'plural' | 'icon'> {
  /** What a finished one is called, as in "2 of 9 solved". */
  doneWord: Section['done'];
  /** The same count by difficulty, easiest first. */
  shares: readonly Share[];
}

/**
 * What an account keeps, so that a profile says the same on every device. Labs and lessons are only
 * saved in the browser, and are on the Progress page.
 */
const keptInAccount = [bugHunt, incidentRoom, codeReview, problemSet] as const;

/** What the player has solved of each kind that their account keeps, in the menu's order. */
export function solvedRecordOf(store: ClearableStore): SolvedKind[] {
  const { stateOf } = readPlayerProgress(store);
  return keptInAccount.map(({ title, href, plural, icon, done, kind, items }) => {
    const parts = items.map(({ id, difficulty }) => ({
      ...(difficulty && { difficulty }),
      isDone: stateOf(kind, id) === 'done',
    }));
    return {
      title,
      href,
      plural,
      icon,
      doneWord: done,
      ...countOf(parts),
      shares: sharesOf(parts, title),
    };
  });
}
