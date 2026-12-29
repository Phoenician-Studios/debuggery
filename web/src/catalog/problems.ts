import summaries from 'virtual:problem-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { ProblemSummary } from './problemSpec.ts';

/**
 * Every coding problem, easiest first. Within a difficulty they follow `problems/order.json`.
 * `loadProblem` gets the rest of one.
 */
export const problems: readonly ProblemSummary[] = summaries.toSorted(byDifficulty);

/** Says what a page is about in a tab or a search result, after its own title. */
export function pageKindOf({ language }: Pick<ProblemSummary, 'language'>): string {
  return language === 'sql' ? 'SQL problem' : 'TypeScript problem';
}

export function findProblem(id: string): ProblemSummary | undefined {
  return problems.find((problem) => problem.id === id);
}
