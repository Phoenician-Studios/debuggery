import { useEffect, useRef } from 'react';
import reports from 'virtual:level-reports';
import type { BestScores } from '../bug-hunt/progress.ts';
import { levelHref, reviewsHref } from '../bug-hunt/useHashRoute.ts';
import { difficulties } from '../difficulty/difficulty.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import type { ChartedConstellation } from '../galaxy/chart.ts';
import { suggestedLevel } from '../galaxy/suggestedLevel.ts';
import { levels } from '../bug-hunt/catalog.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { usePageTitle } from '../pageTitle.ts';
import type { OpenedList } from '../bug-hunt/levelsAround.ts';
import { FilterBar } from './FilterBar.tsx';
import { filtersHref, isFiltered, noFilters } from './filters.ts';
import { findLevels, type ListedLevel } from './findLevels.ts';
import { LevelGroup } from './LevelGroup.tsx';
import { LevelRow, levelRowId } from './LevelRow.tsx';
import { useFilters } from './useFilters.ts';
import { ViewSwitch } from './ViewSwitch.tsx';
import '../practice/practice.css';
import './level-list.css';

const reportById = new Map(reports.map(({ id, bugReport }) => [id, bugReport]));
const listed: readonly ListedLevel[] = levels.map((level) => ({
  ...level,
  bugReport: reportById.get(level.id) ?? '',
}));

interface LevelListScreenProps {
  chart: readonly ChartedConstellation<LevelSummary>[];
  bestScores: BestScores;
  /** The Level the player just left, so they carry on where they were in the list. */
  cameFromLevelId: string | undefined;
  /** Called before a link in the list is followed, with what the list shows. */
  onOpen: (list: OpenedList) => void;
}

/** Every Level in one list, to search and filter. */
export default function LevelListScreen({
  chart,
  bestScores,
  cameFromLevelId,
  onOpen,
}: LevelListScreenProps) {
  usePageTitle('All bugs · Bug Hunt');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const startRowId = useRef(cameFromLevelId && levelRowId(cameFromLevelId));
  useEffect(() => {
    const row = startRowId.current ? document.getElementById(startRowId.current) : null;
    if (row) {
      row.focus();
      return;
    }
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const { filters, changeFilters, saveSearch } = useFilters();
  const found = findLevels(listed, filters, bestScores);
  const next = suggestedLevel(chart, bestScores);
  const solvedCount = listed.filter(({ id }) => bestScores[id] !== undefined).length;

  const rowsOf = (group: readonly ListedLevel[], showsDifficulty: boolean) => (
    <ul className="level-list__rows" data-shows-difficulty={showsDifficulty}>
      {group.map((level) => {
        const best = bestScores[level.id];
        return (
          <li key={level.id}>
            <LevelRow level={level} best={best} showsDifficulty={showsDifficulty} />
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      className="practice-list practice-list--wide level-list"
      // Before the link that was clicked leads away, so the way back has the whole search.
      onClickCapture={() => {
        saveSearch();
        onOpen({ href: filtersHref(filters), levelIds: found.map(({ id }) => id) });
      }}
    >
      <div className="level-list__top">
        <h1 ref={headingRef} tabIndex={-1}>
          Bug Hunt
        </h1>
        <ViewSwitch view="list" />
      </div>
      <p>
        Find the line that’s wrong in a small program, then fix it. You’ve solved {solvedCount} of{' '}
        {listed.length}.
      </p>
      {next ? (
        <a className="next-up level-list__next" href={levelHref(next.id)}>
          <span className="next-up__label">
            {solvedCount === 0 ? 'Start here' : 'Next up'} ·{' '}
            <DifficultyLabel difficulty={next.difficulty} /> · {next.minutes} min
          </span>
          <span className="next-up__title">{next.title}</span>
        </a>
      ) : (
        <p className="next-up next-up--done">You’ve solved every bug.</p>
      )}
      <p className="level-list__reviews">
        Reading somebody else’s changes is a skill of its own.{' '}
        <a href={reviewsHref}>Review a pull request</a>.
      </p>
      <FilterBar levels={listed} filters={filters} onChange={changeFilters} />
      <div className="level-list__count">
        <p role="status">{countText(found.length)}</p>
        {isFiltered(filters) && (
          <button type="button" className="text-button" onClick={() => changeFilters(noFilters)}>
            Clear filters
          </button>
        )}
      </div>
      {filters.search.trim() === ''
        ? difficulties.map((difficulty) => {
            const group = found.filter((level) => level.difficulty === difficulty);
            if (group.length === 0) return null;
            return (
              <LevelGroup
                key={difficulty}
                difficulty={difficulty}
                levels={group}
                bestScores={bestScores}
                isShort={!isFiltered(filters)}
                mustShowId={cameFromLevelId}
                renderRows={(shown) => rowsOf(shown, false)}
              />
            );
          })
        : // The best match comes first, whatever its difficulty.
          rowsOf(found, true)}
    </div>
  );
}

function countText(count: number): string {
  if (count === 0) return 'No bugs match all of that. Try fewer filters or another word.';
  return count === 1 ? '1 bug' : `${count} bugs`;
}
