import type { Move } from './investigation.ts';

export const startingScore = 100;
/** Getting to the end always earns something, however long it took. */
export const minimumScore = 10;

/** Reading evidence, pinning it and opening hints are free. Only guesses cost points. */
export const costs = {
  hint: 0,
  /** A believable wrong line. It costs less because following it is good detective work. */
  lead: 5,
  'wrong-line': 10,
  'right-line': 0,
  'wrong-fix': 15,
  'right-fix': 0,
  'prevention-best': 0,
  'prevention-helps': 5,
  'prevention-weak': 15,
} as const satisfies Record<Move, number>;

export function scoreInvestigation(moves: readonly Move[]): number {
  const spent = moves.reduce((total, move) => total + costs[move], 0);
  return Math.max(minimumScore, startingScore - spent);
}
