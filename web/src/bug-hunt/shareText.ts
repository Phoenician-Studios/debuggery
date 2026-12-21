import type { RoundMove } from './round.ts';

const moveSymbols: Record<RoundMove, string> = {
  probe: '🔍',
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
  const trail = moves.map((move) => moveSymbols[move]).join('');
  return [`Debuggery · Bug Hunt`, levelTitle, `${trail} ${score}/100`, levelUrl].join('\n');
}
