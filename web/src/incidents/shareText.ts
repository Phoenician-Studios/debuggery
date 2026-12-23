import type { Move } from './investigation.ts';

const moveSymbols: Record<Move, string> = {
  hint: '💡',
  lead: '🟧',
  'wrong-line': '🟥',
  'right-line': '🟩',
  'wrong-fix': '🟥',
  'right-fix': '🟩',
  'prevention-best': '🟩',
  'prevention-helps': '🟨',
  'prevention-weak': '🟥',
};

/** The incident in one line: a symbol for each move, then the score. */
export function resultLine(moves: readonly Move[], score: number): string {
  return `${moves.map((move) => moveSymbols[move]).join('')} ${score}/100`;
}

export interface ShareInput {
  title: string;
  url: string;
  score: number;
  moves: readonly Move[];
}

/** What a player can paste to show how they did. It never says what the cause was. */
export function buildShareText({ title, url, score, moves }: ShareInput): string {
  return ['Debuggery · Production incident', title, resultLine(moves, score), url].join('\n');
}
