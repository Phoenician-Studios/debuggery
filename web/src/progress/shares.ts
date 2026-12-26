import { difficulties, type Difficulty } from '../difficulty/difficulty.ts';

export interface Count {
  done: number;
  total: number;
}

/** How much of one difficulty is done, or of the parts that have none. */
export interface Share extends Count {
  name: string;
  difficulty?: Difficulty;
}

interface Part {
  difficulty?: Difficulty;
  isDone: boolean;
}

const names: Record<Difficulty, string> = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

/**
 * Splits parts by difficulty, easiest first. The ones without a difficulty come last, under the
 * name given for them. A share with nothing in it is left out.
 */
export function sharesOf(parts: readonly Part[], ungradedName: string): Share[] {
  const share = (name: string, difficulty: Difficulty | undefined): Share => {
    const members = parts.filter((part) => part.difficulty === difficulty);
    return { name, ...(difficulty && { difficulty }), ...countOf(members) };
  };
  return [
    ...difficulties.map((difficulty) => share(names[difficulty], difficulty)),
    share(ungradedName, undefined),
  ].filter(({ total }) => total > 0);
}

export function countOf(parts: readonly { isDone: boolean }[]): Count {
  return { done: parts.filter(({ isDone }) => isDone).length, total: parts.length };
}
