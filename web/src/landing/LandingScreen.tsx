import { useEffect, useRef } from 'react';
import { findLevel, firstLevelId, levels } from '../bug-hunt/catalog.ts';
import { loadBestScores, type KeyValueStore } from '../bug-hunt/progress.ts';
import { incidentHref, levelHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { progressHref } from '../menu/places.ts';
import { usePageTitle } from '../pageTitle.ts';
import { IncidentPreview } from './IncidentPreview.tsx';
import { LabPreview } from './LabPreview.tsx';
import { TryABug } from './TryABug.tsx';
import { WaysIn } from './WaysIn.tsx';
import { whereYouAre } from './whereYouAre.ts';
import './landing.css';

const firstLevelHref = levelHref(firstLevelId);
const firstLevelMinutes = findLevel(firstLevelId)?.minutes;

/** The home page: something to solve right away, easy or hard, and the four ways in. */
export function LandingScreen({ store }: { store: KeyValueStore }) {
  const { solvedBugs, next, nextIncident } = whereYouAre(loadBestScores(store));
  const isReturning = solvedBugs > 0;
  const headingRef = useRef<HTMLHeadingElement>(null);
  usePageTitle();
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="landing">
      <div className="landing__hero">
        <div className="landing__pitch">
          <h1 ref={headingRef} tabIndex={-1}>
            Think like an engineer.
          </h1>
          <p>
            Practice debugging real code, investigating production incidents and designing systems,
            for your job or your next interview.
          </p>
          <div className="landing__actions">
            {isReturning ? (
              <>
                <NextBug next={next} />
                <a className="button button--quiet" href={progressHref}>
                  See your progress
                </a>
              </>
            ) : (
              <>
                <a className="button" href={firstLevelHref}>
                  Start with an easy bug →
                </a>
                {nextIncident && (
                  <a className="button button--quiet" href={incidentHref(nextIncident.id)}>
                    Try{' '}
                    {nextIncident.difficulty === 'easy'
                      ? 'an easy'
                      : `a ${nextIncident.difficulty}`}{' '}
                    incident
                  </a>
                )}
              </>
            )}
          </div>
          <p className="landing__terms">
            {isReturning
              ? `You’ve solved ${solvedBugs} of ${levels.length} bugs.`
              : 'It’s free, and you don’t need an account.'}
          </p>
        </div>
        <TryABug nextHref={isReturning && next ? levelHref(next.id) : firstLevelHref} />
      </div>

      <WaysIn />
      <IncidentPreview />
      <LabPreview />

      <section className="landing__end" aria-labelledby="landing-end">
        <h2 id="landing-end">{isReturning ? 'Ready for another?' : 'Start with one bug.'}</h2>
        {isReturning ? (
          <NextBug next={next} />
        ) : (
          <>
            <p>The first one is short. It takes about {firstLevelMinutes} minutes.</p>
            <a className="button" href={firstLevelHref}>
              Open the first bug →
            </a>
          </>
        )}
      </section>

      <p className="landing__small-print">
        The people and companies are made up. The logs, values and results are what came out when we
        ran the code.
      </p>
    </div>
  );
}

function NextBug({ next }: { next: LevelSummary | undefined }) {
  return next ? (
    <a className="button" href={levelHref(next.id)}>
      Next bug: {next.title}&nbsp;→
    </a>
  ) : (
    <a className="button" href={universeHref}>
      Back to the map →
    </a>
  );
}
