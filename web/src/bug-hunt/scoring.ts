/** Everything that costs points during a round. */
export interface RoundCosts {
  probesOpened: number;
  wrongLines: number;
  wrongFixes: number;
}

export const scoringRules = {
  startingScore: 100,
  perProbe: 10,
  perWrongLine: 15,
  perWrongFix: 20,
  /** Solving a Level always earns something, however long it took. */
  minimumScore: 10,
} as const;

export function scoreRound(costs: RoundCosts): number {
  const spent =
    costs.probesOpened * scoringRules.perProbe +
    costs.wrongLines * scoringRules.perWrongLine +
    costs.wrongFixes * scoringRules.perWrongFix;
  return Math.max(scoringRules.minimumScore, scoringRules.startingScore - spent);
}
