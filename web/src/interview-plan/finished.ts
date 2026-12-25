import { loadSolvedBlueprints } from '../blueprints/solved.ts';
import { loadBestScores, type KeyValueStore } from '../bug-hunt/progress.ts';
import { loadMarks, type SelfMarks } from '../interview-practice/selfMarks.ts';
import { isFinished, loadAnswers } from '../interviews/answers.ts';
import { loadRead } from '../lessons/readLessons.ts';
import { loadSolved } from '../problems/notebook.ts';
import type { PlanPage } from './planItems.ts';

/** What this browser already knows about the pages in a plan. The plan saves nothing about them. */
export interface Finished {
  isDone: (page: Pick<PlanPage, 'id'>) => boolean;
  marks: SelfMarks;
}

export function finishedIn(store: KeyValueStore): Finished {
  const marks = loadMarks(store);
  const scores = loadBestScores(store);
  const read = loadRead(store);
  const solved = loadSolved(store);
  const solvedLabs = loadSolvedBlueprints(store);

  return {
    marks,
    isDone: ({ id: itemId }) => {
      const [kind, id = ''] = itemId.split(':');
      switch (kind) {
        case 'lesson':
          return read.includes(id);
        // These pages have no mark for having read them, only for their question.
        case 'topic':
          return isAnswered(marks, `topic/${id}`);
        case 'problem':
          return solved.includes(id);
        case 'lab':
          return solvedLabs.includes(id);
        case 'interview':
          return isFinished(loadAnswers(store, id));
        default:
          return scores[id] !== undefined;
      }
    },
  };
}

/** However it went. */
export function isAnswered({ had, again }: SelfMarks, questionId: string): boolean {
  return had.includes(questionId) || again.includes(questionId);
}
