import { useEffect, useRef, useState } from 'react';
import { firstLevelId } from '../bug-hunt/catalog.ts';
import { loadBestScores, type KeyValueStore } from '../bug-hunt/progress.ts';
import { incidentHref, levelHref, privacyHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { progressHref } from '../menu/places.ts';
import { usePageTitle } from '../pageTitle.ts';
import { IncidentPreview } from './IncidentPreview.tsx';
import { LabPreview } from './LabPreview.tsx';
import { incidentId } from './orderLogs.ts';
import { TryABug } from './TryABug.tsx';
import { WaysIn } from './WaysIn.tsx';
import './landing.css';

const firstLevelHref = levelHref(firstLevelId);

/** The home page: something to solve right away, easy or hard, and the four ways in. */
export function LandingScreen({ store }: { store: KeyValueStore }) {
  const [isReturning] = useState(() => Object.keys(loadBestScores(store)).length > 0);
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
            Investigate production failures, debug real-world code, and discover how systems behave
            under pressure.
          </p>
          <div className="landing__actions">
            {isReturning ? (
              <>
                <a className="button" href={universeHref}>
                  Back to the map →
                </a>
                <a className="button button--quiet" href={progressHref}>
                  See your progress
                </a>
              </>
            ) : (
              <>
                <a className="button" href={firstLevelHref}>
                  Start with an easy bug →
                </a>
                <a className="button button--quiet" href={incidentHref(incidentId)}>
                  Try a hard incident
                </a>
              </>
            )}
          </div>
          <p className="landing__terms">It’s free, and you don’t need an account.</p>
        </div>
        <TryABug nextHref={firstLevelHref} />
      </div>

      <WaysIn />
      <IncidentPreview />
      <LabPreview />

      <footer className="landing__footer">
        <p>
          The people and companies are made up. The logs, values and results are what came out when
          we ran the code.
        </p>
        <a href={privacyHref}>Privacy</a>
      </footer>
    </div>
  );
}
