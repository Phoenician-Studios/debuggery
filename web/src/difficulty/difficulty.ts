import { z } from 'zod/mini';

/** Easiest first. */
export const difficulties = ['easy', 'medium', 'hard'] as const;

export const difficultySchema = z.enum(difficulties);

export type Difficulty = z.infer<typeof difficultySchema>;

/**
 * The colors of real stars: hot blue-white ones, gold ones, and cooler red ones. Each is darker
 * than the one before it, so they still differ for players who can't tell red from gold.
 */
export const difficultyColors: Record<Difficulty, string> = {
  easy: '#bcd8ff',
  medium: '#ffc24d',
  hard: '#ff6a4a',
};

export function byDifficulty(a: { difficulty: Difficulty }, b: { difficulty: Difficulty }): number {
  return difficulties.indexOf(a.difficulty) - difficulties.indexOf(b.difficulty);
}

export interface DifficultyTally {
  difficulty: Difficulty;
  lit: number;
  total: number;
}

/** How many Levels of each difficulty are solved, leaving out difficulties with no Levels. */
export function tallyByDifficulty(
  levels: readonly { id: string; difficulty: Difficulty }[],
  bestScores: Readonly<Record<string, number>>,
): DifficultyTally[] {
  return difficulties
    .map((difficulty) => {
      const members = levels.filter((level) => level.difficulty === difficulty);
      const lit = members.filter(({ id }) => bestScores[id] !== undefined).length;
      return { difficulty, lit, total: members.length };
    })
    .filter(({ total }) => total > 0);
}
