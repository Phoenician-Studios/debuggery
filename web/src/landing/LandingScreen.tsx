import { useEffect, useRef } from 'react';
import type { Player } from '../account/session.ts';
import { firstLevelId } from '../catalog/levels.ts';
import type { ClearableStore } from '../storage/store.ts';
import { continueHref, levelHref } from '../addresses/hrefs.ts';
import { HeroPage } from '../hero-page/HeroPage.tsx';
import { usePageTitle } from '../pageTitle.ts';
import { TryABug } from './TryABug.tsx';
import { visitorOf } from './visitor.ts';
import './landing.css';

interface LandingScreenProps {
  store: ClearableStore;
  player: Player | null;
}

/** The home page: what the site is, one way to start or go on, and a tiny bug to try. */
export function LandingScreen({ store, player }: LandingScreenProps) {
  const visitor = visitorOf(store, player);
  const headingRef = useRef<HTMLHeadingElement>(null);
  usePageTitle();
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <HeroPage
      words={
        <>
          <h1 ref={headingRef} tabIndex={-1}>
            Think like an engineer.
          </h1>
          <p>
            Practice finding bugs, investigating production incidents and reviewing code, for your
            job or your next interview.
          </p>
          {visitor === 'new' && <FirstStep isSignedIn={player !== null} />}
          {visitor === 'returning' && (
            <a className="button landing__start" href={continueHref}>
              Continue where you left off →
            </a>
          )}
        </>
      }
      beside={<TryABug visitor={visitor} />}
    >
      <p className="landing__small-print">
        The people and companies are made up. The logs, values and results are what came out when we
        ran the code.
      </p>
    </HeroPage>
  );
}

function FirstStep({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <>
      <a className="button landing__start" href={levelHref(firstLevelId)}>
        Start with an easy bug →
      </a>
      <p className="landing__terms">
        {isSignedIn
          ? 'It’s free.'
          : 'It’s free. You sign in with GitHub or Google to play, and the lessons are open to everyone.'}
      </p>
    </>
  );
}
