import type { RoundMove } from './round.ts';
import { scoringRules } from './scoring.ts';

/** What the game says out loud (and to screen readers) after the player's latest move. */
export function describeMove(move: RoundMove | undefined): string {
  switch (move) {
    case undefined:
      return '';
    case 'probe':
      return `Probe opened, −${scoringRules.perProbe}.`;
    case 'wrong-line':
      return `That line is fine. −${scoringRules.perWrongLine}.`;
    case 'right-line':
      return 'Found it. Now pick the fix.';
    case 'wrong-fix':
      return `That fix still fails the hidden tests. −${scoringRules.perWrongFix}.`;
    case 'right-fix':
      return 'Fixed. Every test passes.';
  }
}
