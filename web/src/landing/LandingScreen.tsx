import { lazy, Suspense, useEffect, useRef } from 'react';
import { nameOf, type Player } from '../account/session.ts';
import { firstLevelId, levels } from '../catalog/levels.ts';
import { loadBestScores } from '../best-scores/bestScores.ts';
import type { ClearableStore } from '../storage/store.ts';
import { levelHref, progressHref } from '../addresses/hrefs.ts';
import { loadPageFile } from '../page-loading/loadPageFile.ts';
import { usePageTitle } from '../pageTitle.ts';
import { hasPlayed } from './hasPlayed.ts';
import { TryABug } from './TryABug.tsx';
import { WaysInList } from './WaysInList.tsx';
import './landing.css';

// It reads the title of everything on the site, which a new visitor doesn't need yet.
const ContinueCard = lazy(() => loadPageFile('continue', () => import('./ContinueCard.tsx')));

interface LandingScreenProps {
  store: ClearableStore;
  /** Who's signed in, if anyone is. */
  player?: Player | null;
}

/** The home page: one way to start, with a tiny bug to try, or what a returning player was doing. */
export function LandingScreen({ store, player = null }: LandingScreenProps) {
  const isReturning = hasPlayed(store);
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
            {isReturning ? welcome(player) : 'Think like an engineer.'}
          </h1>
          {isReturning ? <SoFar store={store} /> : <Pitch />}
        </div>
        {isReturning ? (
          <Suspense fallback={<div className="continue" aria-hidden="true" />}>
            <ContinueCard store={store} />
          </Suspense>
        ) : (
          <TryABug />
        )}
      </div>
      <WaysInList />
      <p className="landing__small-print">
        The people and companies are made up. The logs, values and results are what came out when we
        ran the code.
      </p>
    </div>
  );
}

const welcome = (player: Player | null) =>
  player ? `Welcome back, ${nameOf(player)}.` : 'Welcome back.';

function Pitch() {
  return (
    <>
      <p>
        Practice finding bugs, investigating production incidents and reviewing code, for your job
        or your next interview.
      </p>
      <a className="button landing__start" href={levelHref(firstLevelId)}>
        Start with an easy bug →
      </a>
      <p className="landing__terms">
        It’s free. You sign in with GitHub or Google to play, and the lessons are open to everyone.
      </p>
    </>
  );
}

function SoFar({ store }: { store: ClearableStore }) {
  const scores = loadBestScores(store);
  const solved = levels.filter(({ id }) => scores[id] !== undefined).length;
  return (
    <p className="landing__so-far">
      {solved > 0 && `You’ve solved ${solved} of ${levels.length} bugs. `}
      <a href={progressHref}>See your progress</a>
    </p>
  );
}
