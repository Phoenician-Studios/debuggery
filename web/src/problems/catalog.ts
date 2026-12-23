import summaries from 'virtual:problem-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { ProblemSummary } from './problem.ts';

/**
 * Every coding problem, easiest first. Within a difficulty they follow `problems/order.json`.
 * `loadProblem` gets the rest of one.
 */
export const problems: readonly ProblemSummary[] = summaries.toSorted(byDifficulty);

export function findProblem(id: string): ProblemSummary | undefined {
  return problems.find((problem) => problem.id === id);
}
