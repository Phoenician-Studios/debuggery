import { loadSolvedBlueprints } from '../blueprints/solved.ts';
import { startedBlueprintIds } from '../blueprints/startedBlueprints.ts';
import { loadBestScores, type ClearableStore } from '../bug-hunt/progress.ts';
import { startedIncidentIds } from '../incidents/caseFile.ts';
import { answeredIds, loadMarks } from '../interview-practice/selfMarks.ts';
import { finishedInterviewIds, startedInterviewIds } from '../interviews/answers.ts';
import { loadRead } from '../lessons/readLessons.ts';
import { draftedIds, loadSolved } from '../problems/notebook.ts';
import { startedReviewIds } from '../reviews/savedReviews.ts';

/** Everything on the site that a player can finish. */
export type ItemKind =
  'level' | 'incident' | 'review' | 'problem' | 'lab' | 'interview' | 'lesson' | 'question';

export type ItemState = 'new' | 'started' | 'done';

export interface PlayerProgress {
  stateOf: (kind: ItemKind, id: string) => ItemState;
}

interface SavedIds {
  done: readonly string[];
  /** These may be done as well, because what the player wrote stays. */
  started: readonly string[];
}

/** What this browser knows now. Read it again after something changes. */
export function readPlayerProgress(store: ClearableStore): PlayerProgress {
  const saved = savedIds(store);
  return {
    stateOf: (kind, id) => {
      const { done, started } = saved[kind];
      if (done.includes(id)) return 'done';
      return started.includes(id) ? 'started' : 'new';
    },
  };
}

/** Each feature decides what done and started mean for its own pages. This only collects it. */
function savedIds(store: ClearableStore): Readonly<Record<ItemKind, SavedIds>> {
  // One solved in practice has a score of 0, and still counts.
  const scored = Object.keys(loadBestScores(store));
  return {
    level: { done: scored, started: [] },
    incident: { done: scored, started: startedIncidentIds(store) },
    review: { done: scored, started: startedReviewIds(store) },
    problem: { done: loadSolved(store), started: draftedIds(store) },
    lab: { done: loadSolvedBlueprints(store), started: startedBlueprintIds(store) },
    interview: { done: finishedInterviewIds(store), started: startedInterviewIds(store) },
    lesson: { done: loadRead(store), started: [] },
    question: { done: answeredIds(loadMarks(store)), started: [] },
  };
}
