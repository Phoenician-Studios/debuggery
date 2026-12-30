import termsOfProblems from 'virtual:problem-terms';
import { problems } from '../catalog/problems.ts';
import type { ProblemSummary } from '../catalog/problemSpec.ts';
import { conceptName } from '../concepts/concepts.ts';
import { distanceTo, wordsIn } from '../search/matchWords.ts';

const hiddenTexts = new Map(
  termsOfProblems.map(({ id, pattern, terms = [] }) => [
    id,
    [pattern?.name, ...terms].filter(Boolean).join(' '),
  ]),
);

/**
 * The Problems that have every word of the search, best match first. Somebody who looks for
 * "debounce" wants to practice exactly that, so the names of patterns count too.
 */
export function findProblems(search: string): ProblemSummary[] {
  const words = wordsIn(search);
  if (words.length === 0) return [];
  return problems
    .map((problem) => ({ problem, distance: distanceTo(words, textsOf(problem)) }))
    .filter(({ distance }) => distance < Infinity)
    .toSorted((a, b) => a.distance - b.distance)
    .map(({ problem }) => problem);
}

function textsOf({ id, title, concepts }: ProblemSummary): string[] {
  return [title, hiddenTexts.get(id) ?? '', concepts.map(conceptName).join(' ')];
}
