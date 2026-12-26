import type { RoundMove, RoundState } from './round.ts';
import { getsThePhrase } from '../miss/miss.ts';
import { scoringRules } from './scoring.ts';

/** What the game says out loud (and to screen readers) after the player's latest move. */
export function describeLatest(
  { moves, reply }: Pick<RoundState, 'moves' | 'reply'>,
  isScored: boolean,
): string {
  const cost = (points: number) => (isScored ? ` −${points}.` : '');
  const move = moves.at(-1);
  switch (move) {
    case undefined:
      return '';
    case 'probe':
      return `Value shown.${cost(scoringRules.perProbe)}${isFirst(moves, 'probe') ? ' Steps count in the order the code ran.' : ''}`;
    case 'lead':
      return `Not quite.${cost(scoringRules.perLead)} ${reply ?? ''}`.trim();
    case 'wrong-line':
      return `That isn’t the line that causes it.${cost(scoringRules.perWrongLine)}`;
    case 'right-line':
      return 'That’s the line. Now fix it.';
    case 'wrong-fix':
      return `That fix still fails the hidden tests.${cost(scoringRules.perWrongFix)}`;
    case 'right-fix':
      return 'Fixed. All the tests pass.';
  }
}

export function isRight(move: RoundMove | undefined): boolean {
  return move === 'right-line' || move === 'right-fix';
}

/** Whether the latest move is the first of its kind, so that an explanation comes only once. */
function isFirst(moves: readonly RoundMove[], kind: RoundMove): boolean {
  return moves.indexOf(kind) === moves.length - 1;
}

/**
 * Something kind for the miss that gets the phrase, or null for every other move. It only
 * suggests what the player can still do, since the game can't tell how close they are. A lead
 * isn't a miss here, because its own reply already says something helpful.
 */
export function comfortAfter(
  moves: readonly RoundMove[],
  { hasUnopenedProbes }: { hasUnopenedProbes: boolean },
): string | null {
  const isMiss = (move: RoundMove | undefined) => move === 'wrong-line' || move === 'wrong-fix';
  const latest = moves.at(-1);
  if (!isMiss(latest) || !getsThePhrase(moves.filter(isMiss).length)) return null;
  if (latest === 'wrong-fix') {
    return 'Wrong fixes often look right. Read the bug report again for a case the fix misses.';
  }
  return hasUnopenedProbes
    ? 'It happens to everyone. Inspect a value to see what the code really did.'
    : 'It happens to everyone. Check the values you’ve inspected against the bug report.';
}

/** The second wrong line gets something kind. From the third on, it's time for a method. */
const wrongLinesOfSomebodyStuck = 3;

/** Whether the player has just pointed at one more wrong line after several others. */
export function isStuck(moves: readonly RoundMove[]): boolean {
  const isWrongLine = (move: RoundMove | undefined) => move === 'wrong-line' || move === 'lead';
  return isWrongLine(moves.at(-1)) && moves.filter(isWrongLine).length >= wrongLinesOfSomebodyStuck;
}
