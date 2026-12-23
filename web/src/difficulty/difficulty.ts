import { z } from 'zod';

/** Easiest first. */
export const difficulties = ['easy', 'medium', 'hard'] as const;

export const difficultySchema = z.enum(difficulties);

export type Difficulty = z.infer<typeof difficultySchema>;

/**
 * Traffic light colours. The green leans towards blue and the red is darker than the other two,
 * which keeps them apart for players who can't tell red from green.
 */
export const difficultyColors: Record<Difficulty, string> = {
  easy: '#5fe8b0',
  medium: '#ffd24a',
  hard: '#ff6459',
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
