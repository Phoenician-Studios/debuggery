import summaries from 'virtual:problem-summaries';
import { byDifficulty } from '../difficulty/difficulty.ts';
import type { ProblemSummary } from './problem.ts';

/** Every coding problem, easiest first. `loadProblem` gets the rest of one. */
export const problems: readonly ProblemSummary[] = [...summaries].sort(
  (a, b) => byDifficulty(a, b) || a.title.localeCompare(b.title),
);

export function findProblem(id: string): ProblemSummary | undefined {
  return problems.find((problem) => problem.id === id);
}
