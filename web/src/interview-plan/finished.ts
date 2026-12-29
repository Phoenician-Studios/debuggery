import type { PageKind } from '../catalog/itemId.ts';
import { loadMarks, type SelfMarks } from '../explain-it/selfMarks.ts';
import { readPlayerProgress } from '../player-progress/playerProgress.ts';
import type { ClearableStore } from '../storage/store.ts';
import type { PlanPage } from './planItems.ts';

/** What this browser already knows about the pages in a plan. The plan saves nothing about them. */
export interface Finished {
  isDone: (page: Pick<PlanPage, 'id'>) => boolean;
  marks: SelfMarks;
}

export function finishedIn(store: ClearableStore): Finished {
  const { stateOf } = readPlayerProgress(store);
  return {
    marks: loadMarks(store),
    isDone: ({ id: itemId }) => {
      const [kind, id] = itemId.split(':') as [PageKind, string];
      // These pages have no mark for having read them, only for their question.
      const state = kind === 'topic' ? stateOf('question', `topic/${id}`) : stateOf(kind, id);
      return state === 'done';
    },
  };
}
