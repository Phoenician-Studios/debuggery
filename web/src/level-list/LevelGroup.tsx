import { useRef, useState, type ReactNode } from 'react';
import type { BestScores } from '../best-scores/bestScores.ts';
import { difficultyColors, type Difficulty } from '../difficulty/difficulty.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import type { ListedLevel } from './findLevels.ts';
import { pickAFew } from './pickAFew.ts';

interface LevelGroupProps {
  difficulty: Difficulty;
  levels: readonly ListedLevel[];
  bestScores: BestScores;
  /** Whether to start with only a few of them. */
  isShort: boolean;
  /** A Level that has to be there from the start, because the player just came from it. */
  mustShowId: string | undefined;
  renderRows: (levels: readonly ListedLevel[]) => ReactNode;
}

/** The Levels of one difficulty: a few to choose from, and the rest once they're asked for. */
export function LevelGroup({
  difficulty,
  levels,
  bestScores,
  isShort,
  mustShowId,
  renderRows,
}: LevelGroupProps) {
  const few = pickAFew(levels, bestScores);
  const isMissing =
    levels.some(({ id }) => id === mustShowId) && !few.some(({ id }) => id === mustShowId);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [isOpen, setIsOpen] = useState(isMissing);
  const showsAll = isOpen || !isShort || few.length === levels.length;
  const solvedCount = levels.filter(({ id }) => bestScores[id] !== undefined).length;
  const headingId = `${difficulty}-bugs`;

  return (
    <section
      className="level-group"
      style={{ '--star': difficultyColors[difficulty] }}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} ref={headingRef} tabIndex={-1}>
        <DifficultyLabel difficulty={difficulty} />{' '}
        <span className="level-group__count">
          {solvedCount > 0 && `${solvedCount} of `}
          {levels.length}
          {solvedCount > 0 && ' solved'}
        </span>
      </h2>
      {renderRows(showsAll ? levels : few)}
      {!showsAll && (
        <button
          type="button"
          className="button button--quiet level-group__more"
          onClick={() => {
            setIsOpen(true);
            // The button goes away, and the longer list starts here.
            headingRef.current?.focus({ preventScroll: true });
          }}
        >
          Show all {levels.length} {difficulty} bugs
        </button>
      )}
    </section>
  );
}
