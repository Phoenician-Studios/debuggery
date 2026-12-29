import type { ProblemSummary } from '../catalog/problemSpec.ts';

/**
 * The problem to offer next: the one the player last worked on, or the first unsolved one after
 * it. It goes back to any that were skipped, and it's undefined once they're all solved.
 */
export function whereToGo(
  problems: readonly ProblemSummary[],
  solvedIds: readonly string[],
  lastEditedId: string | null,
): ProblemSummary | undefined {
  const last = Math.max(
    0,
    problems.findIndex(({ id }) => id === lastEditedId),
  );
  return [...problems.slice(last), ...problems.slice(0, last)].find(
    ({ id }) => !solvedIds.includes(id),
  );
}
