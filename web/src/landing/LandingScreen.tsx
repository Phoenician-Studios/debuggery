import { useEffect, useRef, useState } from 'react';
import { findLevel, firstLevelId, levels } from '../bug-hunt/catalog.ts';
import { loadBestScores, type KeyValueStore } from '../bug-hunt/progress.ts';
import { incidentHref, levelHref, privacyHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { incidents } from '../incidents/catalog.ts';
import { learnHref, problemsHref } from '../practice/practiceRoute.ts';
import { problems } from '../problems/catalog.ts';
import { usePageTitle } from '../pageTitle.ts';
import { Difference } from './Difference.tsx';
import { TryABug } from './TryABug.tsx';
import './landing.css';

const firstLevelHref = levelHref(firstLevelId);
/** One Level of each difficulty, all in the galaxy that's open from the start. */
const examples = [firstLevelId, 'stale-search-results', 'oversold-last-item'].flatMap(
  (id) => findLevel(id) ?? [],
);
const [incident] = incidents;

/** The home page: what Debuggery is, a bug to try right away, and where to go next. */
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
            Get good at finding bugs
          </h1>
          <p>
            Debuggery is a place to practice reading code and working out what’s wrong with it. AI
            can write a lot of code for you. Someone still has to notice when it’s wrong.
          </p>
          <div className="landing__actions">
            {isReturning ? (
              <a className="button" href={universeHref}>
                Back to the map →
              </a>
            ) : (
              <>
                <a className="button" href={firstLevelHref}>
                  Start with an easy bug →
                </a>
                <a className="button button--quiet" href={universeHref}>
                  See the map
                </a>
              </>
            )}
          </div>
          <p className="landing__terms">It’s free, and you don’t need an account.</p>
        </div>
        <TryABug nextHref={firstLevelHref} />
      </div>

      <Difference examples={examples} />

      <section className="landing__start" aria-labelledby="start-heading">
        <h2 id="start-heading">Pick where to start</h2>
        <ul>
          <StartingPoint
            href={universeHref}
            name="Find a bug"
            count={`${levels.length} bugs`}
            about="Read a bug report, find the line that causes it and fix it. The easy ones take a few minutes."
          />
          <StartingPoint
            href={problemsHref}
            name="Write some code"
            count={`${problems.length} problems`}
            about="Write a function in TypeScript and run it against tests, right in your browser."
          />
          <StartingPoint
            href={learnHref}
            name="Learn something first"
            count="Short lessons"
            about="JavaScript, Java, Spring, React, Angular, databases, system design, data structures and math."
          />
          {incident && (
            <StartingPoint
              href={incidentHref(incident.id)}
              name="Take on an incident"
              count={`About ${incident.minutes} minutes`}
              about={`${incident.title}, and you have the logs, the database and the code. Best once the easy bugs feel easy.`}
            />
          )}
        </ul>
      </section>

      <section className="landing__sky" aria-labelledby="sky-heading">
        <h2 id="sky-heading">Every bug you solve lights a star</h2>
        <p>
          The bugs live on a map of galaxies, one for each language. Your progress is saved in this
          browser.
        </p>
        <a className="button" href={universeHref}>
          Open the map →
        </a>
      </section>

      <footer className="landing__footer">
        <a href={privacyHref}>Privacy</a>
      </footer>
    </div>
  );
}

interface StartingPointProps {
  href: string;
  name: string;
  count: string;
  about: string;
}

function StartingPoint({ href, name, count, about }: StartingPointProps) {
  return (
    <li>
      <a href={href}>
        <span className="landing__start-name">{name}</span>
        <span className="landing__start-count">{count}</span>
        <span className="landing__start-about">{about}</span>
      </a>
    </li>
  );
}
