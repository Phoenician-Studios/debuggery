import type { ReactNode } from 'react';
import { resultText, type BestScores } from '../bug-hunt/progress.ts';
import {
  adminHref,
  galaxyHref,
  incidentHref,
  levelHref,
  privacyHref,
  universeHref,
} from '../bug-hunt/useHashRoute.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { feedbackHref } from '../visitor-feedback/feedbackRoute.ts';
import { incidents } from '../incidents/catalog.ts';
import { SignalGlyph } from '../incidents/SignalGlyph.tsx';
import { ViewSwitch } from '../level-list/ViewSwitch.tsx';
import type { LevelSummary } from '../levels/recording.ts';
import { progressIn } from './access.ts';
import type { ChartedConstellation } from './chart.ts';
import { DifficultyKey } from './DifficultyKey.tsx';
import { galaxies, type ChartedGalaxy } from './galaxies.ts';
import { ResetProgress } from './ResetProgress.tsx';
import { StarGlyph } from './StarGlyph.tsx';
import { travelHandlers, type StarLinks } from './starLinks.ts';
import { Welcome } from './Welcome.tsx';

interface UniverseIndexProps {
  chart: readonly ChartedConstellation<LevelSummary>[];
  openGalaxyIds: readonly string[];
  bestScores: BestScores;
  next: LevelSummary | undefined;
  links: StarLinks;
  isAdmin: boolean;
  hasProgress: boolean;
  onReset: () => void;
  account: ReactNode;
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
  account,
}: UniverseIndexProps) {
  const isFirstVisit = next !== undefined && Object.keys(bestScores).length === 0;
  return (
    <>
      <ViewSwitch view="galaxy" />
      {isFirstVisit ? (
        <Welcome firstLevel={next} links={links} />
      ) : (
        <>
          <h1 tabIndex={-1}>Bug Hunt</h1>
          <p className="star-index__intro">
            Each star is a small program with a bug in it. Find the line that’s wrong and choose the
            fix to light the star.
          </p>
          <NextUp next={next} links={links} />
        </>
      )}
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
                  ) : galaxy.kind === 'uncharted' ? (
                    'Not built yet'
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
      <IncidentList bestScores={bestScores} />
      {isAdmin && (
        <p className="star-index__admin">
          Admin view is on. <a href={adminHref}>Change</a>
        </p>
      )}
      {account}
      <ResetProgress hasProgress={hasProgress} onReset={onReset} />
      <p className="star-index__links">
        <a href={feedbackHref()}>Feedback</a>
        <a href={privacyHref}>Privacy</a>
      </p>
    </>
  );
}

function IncidentList({ bestScores }: { bestScores: BestScores }) {
  return (
    <section aria-labelledby="incidents-heading">
      <h2 id="incidents-heading">Incidents</h2>
      <p className="star-index__about">
        Something is going wrong on a live site. Search its logs, database and code to find out why.
        Best after a few stars.
      </p>
      <ul>
        {incidents.map(({ id, title, difficulty, minutes }) => {
          const best = bestScores[id];
          return (
            <li key={id}>
              <a className="star-row" href={incidentHref(id)}>
                <SignalGlyph difficulty={difficulty} isResolved={best !== undefined} />
                <span className="star-row__title">{title}</span>
                <span className="star-row__meta">
                  <DifficultyLabel difficulty={difficulty} />
                  <span>{best === undefined ? `About ${minutes} min` : `Best: ${best}/100`}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface GalaxyIndexProps {
  galaxy: ChartedGalaxy;
  chart: readonly ChartedConstellation<LevelSummary>[];
  bestScores: BestScores;
  next: LevelSummary | undefined;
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
      <ViewSwitch view="galaxy" />
      <a className="back-link" href={universeHref}>
        ← All galaxies
      </a>
      <h1 tabIndex={-1}>{galaxy.name}</h1>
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
  level: LevelSummary;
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
        <span>{resultText(best)}</span>
      </span>
    </a>
  );
}

function NextUp({ next: level, links }: { next: LevelSummary | undefined; links: StarLinks }) {
  if (!level) {
    return <p className="next-up next-up--done">You’ve lit every star that’s open to you.</p>;
  }
  return (
    <a className="next-up" href={levelHref(level.id)} {...travelHandlers(level.id, links)}>
      <span className="next-up__label">
        Next up · <DifficultyLabel difficulty={level.difficulty} />
      </span>
      <span className="next-up__title">{level.title}</span>
    </a>
  );
}
