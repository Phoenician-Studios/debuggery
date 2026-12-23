import { difficultyColors, type Difficulty } from './difficulty.ts';

/** The difficulty as a word, in the colour its stars have on the map. */
export function DifficultyLabel({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className="difficulty-label" style={{ color: difficultyColors[difficulty] }}>
      {difficulty}
    </span>
  );
}
