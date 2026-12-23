import type { RoundMove } from './round.ts';

const moveSymbols: Record<RoundMove, string> = {
  probe: '🔍',
  lead: '🟦',
  'wrong-line': '🟥',
  'right-line': '🟨',
  'wrong-fix': '🟧',
  'right-fix': '🟩',
};

export interface ShareCardInput {
  levelTitle: string;
  /** Where a friend can play the same Level. */
  levelUrl: string;
  score: number;
  moves: readonly RoundMove[];
}

/**
 * The text a player can paste to show how they did. It says how many Probes and wrong
 * guesses it took, never which line or which fix, so it can't spoil the Level.
 */
export function buildShareText({ levelTitle, levelUrl, score, moves }: ShareCardInput): string {
  return [`Debuggery · Bug Hunt`, levelTitle, resultLine(moves, score), levelUrl].join('\n');
}

/** The round in one line: a symbol for each move, then the score. */
export function resultLine(moves: readonly RoundMove[], score: number): string {
  return `${moves.map((move) => moveSymbols[move]).join('')} ${score}/100`;
}
