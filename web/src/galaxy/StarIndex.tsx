import type { MouseEvent } from 'react';
import { AccountPanel } from '../account/AccountPanel.tsx';
import type { BestScores } from '../bug-hunt/progress.ts';
import { adminHref, galaxyHref, levelHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import type { Recording } from '../levels/recording.ts';
import { progressIn } from './access.ts';
import type { ChartedConstellation } from './chart.ts';
import { DifficultyKey } from './DifficultyKey.tsx';
import { galaxies, type ChartedGalaxy } from './galaxies.ts';
import { isPlainClick } from './isPlainClick.ts';
import type { NextStop } from './nextStop.ts';
import { ResetProgress } from './ResetProgress.tsx';
import { StarGlyph } from './StarGlyph.tsx';

export interface StarLinks {
  onHighlight: (levelId: string | null) => void;
  /** Flies to the star before opening it. Null when motion is off and links just open. */
  onTravel: ((levelId: string) => void) | null;
}

interface UniverseIndexProps {
  chart: readonly ChartedConstellation<Recording>[];
  openGalaxyIds: readonly string[];
  bestScores: BestScores;
  next: NextStop<Recording> | null;
  links: StarLinks;
  isAdmin: boolean;
  hasProgress: boolean;
  onReset: () => void;
}

/** The list beside the map when every galaxy is in view. */
export function UniverseIndex({
  chart,
  openGalaxyIds,
  bestScores,
  next,
  links,
  isAdmin,
  hasProgress,
  onReset,
}: UniverseIndexProps) {
  return (
    <>
      <h1>Bug Hunt</h1>
      <p className="star-index__intro">
        Each star is a small program with a bug in it. Find the line that’s wrong and choose the fix
        to light the star.
      </p>
      <NextUp next={next} links={links} />
      <h2>Galaxies</h2>
      <ul className="galaxy-list">
        {galaxies.map((galaxy) => {
          const isOpen = openGalaxyIds.includes(galaxy.id);
          const { lit, total } = progressIn(galaxy.id, chart, bestScores);
          return (
            <li key={galaxy.id}>
              <a className="galaxy-row" href={galaxyHref(galaxy.id)} data-open={isOpen}>
                <span
                  className="galaxy-row__swatch"
                  style={{
                    background: `radial-gradient(circle, ${galaxy.look.core} 12%, ${galaxy.look.disc} 38%, transparent 70%)`,
                  }}
                />
                <span className="galaxy-row__name">{galaxy.name}</span>
                <span className="galaxy-row__status">
                  {isOpen ? (
                    `${lit} of ${total} lit`
                  ) : (
                    <>
                      <span className="lock-mark" /> Locked
                    </>
                  )}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      {isAdmin && (
        <p className="star-index__admin">
          Admin view is on. <a href={adminHref}>Change</a>
        </p>
      )}
      <AccountPanel />
      <ResetProgress hasProgress={hasProgress} onReset={onReset} />
    </>
  );
}

interface GalaxyIndexProps {
  galaxy: ChartedGalaxy;
  chart: readonly ChartedConstellation<Recording>[];
  bestScores: BestScores;
  next: NextStop<Recording> | null;
  links: StarLinks;
  openConstellationId: string | null;
  onOpenConstellation: (constellationId: string | null) => void;
}

/** The list beside the map inside one galaxy: its constellations and their stars. */
export function GalaxyIndex({
  galaxy,
  chart,
  bestScores,
  next,
  links,
  openConstellationId,
  onOpenConstellation,
}: GalaxyIndexProps) {
  const { lit, total } = progressIn(galaxy.id, chart, bestScores);
  const constellations = chart.filter((each) => each.galaxy.id === galaxy.id);
  const levels = constellations.flatMap(({ stars }) => stars.map(({ level }) => level));
  return (
    <>
      <a className="back-link" href={universeHref}>
        ← All galaxies
      </a>
      <h1>{galaxy.name}</h1>
      <p className="star-index__progress">
        {lit} of {total} stars lit
      </p>
      <DifficultyKey levels={levels} bestScores={bestScores} />
      <NextUp next={next} links={links} />
      {constellations.map(({ constellation, stars }) => {
        const isOpen = openConstellationId === constellation.id;
        return (
          <section key={constellation.id} className="constellation">
            <h2>
              <button
                type="button"
                aria-pressed={isOpen}
                aria-label={`Zoom to ${constellation.name}`}
                onClick={() => onOpenConstellation(isOpen ? null : constellation.id)}
              >
                {constellation.name}
              </button>
            </h2>
            <p className="constellation__about">{constellation.about}</p>
            <ul>
              {stars.map(({ level }) => (
                <li key={level.id}>
                  <StarRow level={level} best={bestScores[level.id]} links={links} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

function StarRow({
  level,
  best,
  links,
}: {
  level: Recording;
  best: number | undefined;
  links: StarLinks;
}) {
  return (
    <a
      className="star-row"
      id={`star-${level.id}`}
      href={levelHref(level.id)}
      {...travelHandlers(level.id, links)}
    >
      <StarGlyph
        difficulty={level.difficulty}
        isLit={best !== undefined}
        isPerfect={best === 100}
      />
      <span className="star-row__title">{level.title}</span>
      <span className="star-row__meta">
        <DifficultyLabel difficulty={level.difficulty} />
        <span>{best === undefined ? 'Not solved yet' : `Best: ${best}/100`}</span>
      </span>
    </a>
  );
}

function NextUp({ next, links }: { next: NextStop<Recording> | null; links: StarLinks }) {
  if (!next) {
    return <p className="next-up next-up--done">You’ve lit every star that’s open to you.</p>;
  }
  const { level } = next;
  return (
    <a className="next-up" href={levelHref(level.id)} {...travelHandlers(level.id, links)}>
      <span className="next-up__label">
        Next up · <DifficultyLabel difficulty={level.difficulty} />
      </span>
      <span className="next-up__title">{level.title}</span>
    </a>
  );
}

function travelHandlers(levelId: string, { onHighlight, onTravel }: StarLinks) {
  return {
    onPointerEnter: () => onHighlight(levelId),
    onPointerLeave: () => onHighlight(null),
    onFocus: () => onHighlight(levelId),
    onBlur: () => onHighlight(null),
    onClick: (event: MouseEvent) => {
      if (!onTravel || !isPlainClick(event)) return;
      event.preventDefault();
      onTravel(levelId);
    },
  };
}
