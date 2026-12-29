import type { BestScores } from '../best-scores/bestScores.ts';

const few = 4;

/** The first Levels that are still to be solved, or simply the first ones when they all are. */
export function pickAFew<L extends { id: string }>(
  levels: readonly L[],
  bestScores: BestScores,
): L[] {
  // One more row takes the room of the button that would hide it.
  if (levels.length <= few + 1) return [...levels];
  const unsolved = levels.filter(({ id }) => bestScores[id] === undefined);
  return (unsolved.length > 0 ? unsolved : levels).slice(0, few);
}
