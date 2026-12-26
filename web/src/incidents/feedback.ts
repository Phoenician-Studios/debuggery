import type { Investigation, Move } from './investigation.ts';
import { costs } from './scoring.ts';

/** What the incident says out loud, and to screen readers, after the player's latest move. */
export function describeLatest({ moves, reply }: Pick<Investigation, 'moves' | 'reply'>): string {
  const move = moves.at(-1);
  if (!move) return '';
  return [verdicts[move], costs[move] > 0 && `−${costs[move]}.`, reply].filter(Boolean).join(' ');
}

/** Preventions have none, because the debrief opens right after one is picked. */
const verdicts: Partial<Record<Move, string>> = {
  hint: 'Hint opened.',
  lead: 'Not quite.',
  'wrong-line': 'That isn’t the line that causes it.',
  'right-line': 'That’s the cause. Now pick a fix.',
  'wrong-fix': 'That fix still fails the hidden tests.',
  'right-fix': 'Fixed. All the tests pass.',
};

export function isRight(move: Move | undefined): boolean {
  return move === 'right-line' || move === 'right-fix';
}

export function isMiss(move: Move | undefined): boolean {
  return move === 'lead' || move === 'wrong-line' || move === 'wrong-fix';
}
