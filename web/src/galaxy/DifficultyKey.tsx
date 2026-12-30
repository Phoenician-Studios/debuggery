import type { BestScores } from '../best-scores/bestScores.ts';
import { tallyByDifficulty } from '../difficulty/difficulty.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import type { LevelSummary } from '../levels/recording.ts';
import { StarGlyph } from './StarGlyph.tsx';

interface DifficultyKeyProps {
  levels: readonly LevelSummary[];
  bestScores: BestScores;
}

/** Says which star is which difficulty, and how many of each are lit. */
export function DifficultyKey({ levels, bestScores }: DifficultyKeyProps) {
  return (
    <ul className="difficulty-key" aria-label="Stars by difficulty">
      {tallyByDifficulty(levels, bestScores).map(({ difficulty, lit, total }) => (
        <li key={difficulty}>
          <StarGlyph difficulty={difficulty} isLit />
          <DifficultyLabel difficulty={difficulty} />
          <span className="difficulty-key__count">
            {lit} of {total} solved
          </span>
        </li>
      ))}
    </ul>
  );
}
