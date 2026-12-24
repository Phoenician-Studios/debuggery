import { resultText } from '../bug-hunt/progress.ts';
import { levelHref } from '../bug-hunt/useHashRoute.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { StarGlyph } from '../galaxy/StarGlyph.tsx';
import { languages } from './filters.ts';
import { firstSentence, type ListedLevel } from './findLevels.ts';

interface LevelRowProps {
  level: ListedLevel;
  best: number | undefined;
  /** Left out under a heading that already says it. */
  showsDifficulty: boolean;
}

export function LevelRow({ level, best, showsDifficulty }: LevelRowProps) {
  return (
    <a className="level-row" id={levelRowId(level.id)} href={levelHref(level.id)}>
      <StarGlyph
        difficulty={level.difficulty}
        isLit={best !== undefined}
        isPerfect={best === 100}
      />
      <span className="level-row__about">
        <span className="level-row__title">{level.title}</span>
        <span className="level-row__report">{firstSentence(level.bugReport)}</span>
      </span>
      <span className="level-row__facts">
        <span>{languages[level.language]}</span>
        {showsDifficulty && <DifficultyLabel difficulty={level.difficulty} />}
        <span>{level.minutes} min</span>
        {/* The empty star already shows this, so it's only said out loud. */}
        <span className={best === undefined ? 'visually-hidden' : 'level-row__result'}>
          {resultText(best)}
        </span>
      </span>
    </a>
  );
}

export const levelRowId = (levelId: string) => `level-${levelId}`;
