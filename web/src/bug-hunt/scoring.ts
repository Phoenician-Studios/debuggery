/** Everything that costs points during a round. */
export interface RoundCosts {
  probesOpened: number;
  leads: number;
  wrongLines: number;
  wrongFixes: number;
}

export const scoringRules = {
  startingScore: 100,
  perProbe: 10,
  /** A believable wrong line. Suspecting it is good reasoning, so it costs less. */
  perLead: 5,
  perWrongLine: 15,
  perWrongFix: 20,
  /** Solving a Level always earns something, however long it took. */
  minimumScore: 10,
} as const;

export interface Charge {
  what: string;
  points: number;
}

/** What the score lost points for, leaving out anything that cost nothing. */
export function chargesFor({ probesOpened, leads, wrongLines, wrongFixes }: RoundCosts): Charge[] {
  return [
    charge(probesOpened, 'value inspected', scoringRules.perProbe, 'values inspected'),
    charge(leads, 'reasonable guess', scoringRules.perLead, 'reasonable guesses'),
    charge(wrongLines, 'wrong line', scoringRules.perWrongLine),
    charge(wrongFixes, 'wrong fix', scoringRules.perWrongFix, 'wrong fixes'),
  ].filter(({ points }) => points > 0);
}

function charge(count: number, name: string, pointsEach: number, plural = `${name}s`): Charge {
  return { what: `${count} ${count === 1 ? name : plural}`, points: count * pointsEach };
}

export function scoreRound(costs: RoundCosts): number {
  const spent = chargesFor(costs).reduce((total, { points }) => total + points, 0);
  return Math.max(scoringRules.minimumScore, scoringRules.startingScore - spent);
}
