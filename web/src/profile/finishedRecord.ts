import type { ClearableStore } from '../bug-hunt/progress.ts';
import { readPlayerProgress } from '../player-progress/playerProgress.ts';
import {
  bugHunt,
  codeReview,
  incidentRoom,
  labs,
  lessonShelf,
  problemSet,
  type Section,
} from '../progress/sections.ts';
import { countOf, sharesOf, type Count, type Share } from '../progress/shares.ts';

export interface FinishedKind extends Count, Pick<Section, 'title' | 'href' | 'plural' | 'icon'> {
  /** What a finished one is called, as in "2 of 9 solved". */
  doneWord: Section['done'];
  /** Whether an account keeps it. The rest is only saved in the browser. */
  isInAccount: boolean;
  /** The same count by difficulty, easiest first. */
  shares: readonly Share[];
}

/** In the menu's order. An account keeps the first four, and the browser alone keeps the others. */
const sections = [
  ...[bugHunt, incidentRoom, codeReview, problemSet].map((section) => ({
    section,
    isInAccount: true,
  })),
  ...[labs, lessonShelf].map((section) => ({ section, isInAccount: false })),
];

/** How much of each kind the player has finished, as far as this browser knows. */
export function finishedRecordOf(store: ClearableStore): FinishedKind[] {
  const { stateOf } = readPlayerProgress(store);
  return sections.map(({ section, isInAccount }) => {
    const { title, href, plural, icon, done, kind, items } = section;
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
      isInAccount,
      ...countOf(parts),
      shares: sharesOf(parts, title),
    };
  });
}
