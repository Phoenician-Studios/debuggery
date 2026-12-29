import type { BestScores } from '../best-scores/bestScores.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import type { ProblemSummary } from '../catalog/problemSpec.ts';
import { relatedBy } from '../concepts/concepts.ts';
import { skillOf } from '../concepts/skills.ts';
import { noFilters, type LevelFilters } from '../level-list/filters.ts';
import type { LevelSummary } from '../levels/recording.ts';

const mostProblems = 3;

/** With fewer bugs than this in a list, the list gives away what's wrong in them. */
const fewestBugs = 2;

/**
 * A list of unsolved bugs with one in it that this lesson explains. Leading straight to that bug
 * would give away its cause. Undefined when the lesson explains none that's left, or when it's the
 * only unsolved bug.
 */
export function bugsToTry(
  lesson: Pick<LessonSpec, 'id'>,
  levels: readonly LevelSummary[],
  bestScores: BestScores,
): LevelFilters | undefined {
  const unsolved = levels.filter(({ id }) => !(id in bestScores));
  const explained = unsolved.find(({ lessons }) => lessons.includes(lesson.id));
  if (!explained) return undefined;
  const { language } = explained;
  const skill = skillOf(explained);
  const all: LevelFilters = { ...noFilters, progress: 'unsolved' };
  const inLanguage = unsolved.filter((level) => level.language === language);
  const alike = inLanguage.filter((level) => skillOf(level) === skill);
  if (alike.length >= fewestBugs) return { ...all, language, skill };
  if (inLanguage.length >= fewestBugs) return { ...all, language };
  return unsolved.length >= fewestBugs ? all : undefined;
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
