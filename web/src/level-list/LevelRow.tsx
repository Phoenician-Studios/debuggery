import { resultText } from '../bug-hunt/progress.ts';
import { levelHref } from '../bug-hunt/useHashRoute.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import type { Lock } from '../galaxy/access.ts';
import { StarGlyph } from '../galaxy/StarGlyph.tsx';
import { languages } from './filters.ts';
import { firstSentence, type ListedLevel } from './findLevels.ts';

interface LevelRowProps {
  level: ListedLevel;
  best: number | undefined;
  /** Left out under a heading that already says it. */
  showsDifficulty: boolean;
  /** What still keeps this Level closed, if anything does. */
  lock: Lock | null;
}

export function LevelRow({ level, best, showsDifficulty, lock }: LevelRowProps) {
  const about = (
    <>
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
        {lock ? (
          <span>
            <span className="lock-mark" /> Locked
          </span>
        ) : (
          // The empty star already shows this, so it's only said out loud.
          <span className={best === undefined ? 'visually-hidden' : 'level-row__result'}>
            {resultText(best)}
          </span>
        )}
      </span>
    </>
  );
  if (lock) {
    return (
      <div className="level-row" data-locked="true">
        {about}
        <span className="level-row__lock">
          Opens when every star in {lock.byFinishing} is lit. {lock.lit} of {lock.total} so far.
        </span>
      </div>
    );
  }
  return (
    <a className="level-row" id={levelRowId(level.id)} href={levelHref(level.id)}>
      {about}
    </a>
  );
}

export const levelRowId = (levelId: string) => `level-${levelId}`;
