import type { BestScores } from '../bug-hunt/progress.ts';
import { relatedBy } from '../concepts/concepts.ts';
import type { LevelSummary } from '../levels/recording.ts';
import type { ProblemSummary } from '../problems/problem.ts';
import type { LessonSpec } from './lessonSpec.ts';

const mostProblems = 3;

/** The first unsolved Level that this lesson explains. The Levels come easiest first. */
export function levelToTry(
  lesson: Pick<LessonSpec, 'id'>,
  levels: readonly LevelSummary[],
  bestScores: BestScores,
): LevelSummary | undefined {
  return levels.find(({ id, lessons }) => lessons.includes(lesson.id) && !(id in bestScores));
}

/** The Problems closest to this lesson: the unsolved ones first, and only a few. */
export function problemsToTry(
  lesson: Pick<LessonSpec, 'concepts'>,
  problems: readonly ProblemSummary[],
  solvedIds: readonly string[],
): ProblemSummary[] {
  return relatedBy(lesson.concepts, problems)
    .toSorted((a, b) => Number(solvedIds.includes(a.id)) - Number(solvedIds.includes(b.id)))
    .slice(0, mostProblems);
}
