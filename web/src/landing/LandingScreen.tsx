import { useEffect, useRef } from 'react';
import { firstLevelId } from '../catalog/levels.ts';
import type { ClearableStore } from '../storage/store.ts';
import { continueHref, levelHref } from '../addresses/hrefs.ts';
import { hasPlayed } from '../continue/hasPlayed.ts';
import { HeroPage } from '../hero-page/HeroPage.tsx';
import { usePageTitle } from '../pageTitle.ts';
import { TryABug } from './TryABug.tsx';
import './landing.css';

/** The home page: what the site is, one way to start or go on, and a tiny bug to try. */
export function LandingScreen({ store }: { store: ClearableStore }) {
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
          {hasPlayed(store) ? (
            <a className="button landing__start" href={continueHref}>
              Continue where you left off →
            </a>
          ) : (
            <FirstStep />
          )}
        </>
      }
      beside={<TryABug />}
    >
      <p className="landing__small-print">
        The people and companies are made up. The logs, values and results are what came out when we
        ran the code.
      </p>
    </HeroPage>
  );
}

function FirstStep() {
  return (
    <>
      <a className="button landing__start" href={levelHref(firstLevelId)}>
        Start with an easy bug →
      </a>
      <p className="landing__terms">It’s free, and you don’t need an account.</p>
    </>
  );
}
