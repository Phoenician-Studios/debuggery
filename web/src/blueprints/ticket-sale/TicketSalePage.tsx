import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { KeyValueStore } from '../../bug-hunt/progress.ts';
import { labsHref } from '../../practice/practiceRoute.ts';
import { usePageHeading } from '../../practice/usePageHeading.ts';
import { ticketSale } from '../catalog.ts';
import { saveSolvedBlueprint } from '../solved.ts';
import { Brief } from './Brief.tsx';
import { DesignForm } from './DesignForm.tsx';
import { Results } from './Results.tsx';
import { RunList } from './RunList.tsx';
import { runEvening, type StartEvening } from './runEvening.ts';
import { loadSession, saveSession } from './savedSession.ts';
import {
  comparableRuns,
  comparedRun,
  isSameDesign,
  isSolved,
  meetsTargets,
  nextNight,
  play,
  type Guess,
} from './session.ts';
import { SystemDiagram } from './SystemDiagram.tsx';
import { TargetGoals, TargetList } from './TargetList.tsx';
import { useEvenings } from './useEvenings.ts';
import { Walkthrough } from './Walkthrough.tsx';
import { weakSpotIds } from './weakSpots.ts';
import { weakSpotWording } from './wording.ts';
import '../blueprints.css';

interface TicketSalePageProps {
  store: KeyValueStore;
  startEvening?: StartEvening | undefined;
}

export function TicketSalePage({ store, startEvening = runEvening }: TicketSalePageProps) {
  const headingRef = usePageHeading();
  const [session, dispatch] = useReducer(play, store, loadSession);
  const [status, setStatus] = useState<'idle' | 'running' | 'failed'>('idle');
  const designRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const { design, guess, runs } = session;
  const latest = runs.at(-1);
  const compared = comparedRun(session);
  const onScreen = useMemo(() => [latest, compared].filter((run) => !!run), [latest, compared]);
  const evenings = useEvenings(onScreen, startEvening);
  const report = latest && evenings.reportOf(latest);
  const comparedReport = compared && evenings.reportOf(compared);
  const night = nextNight(session);
  const solved = isSolved(session);

  const finished = useRef(false);
  useEffect(() => {
    // Someone who comes back starts at the top of the page, not at their last results.
    if (!finished.current) return;
    finished.current = false;
    // Focus alone may leave the heading at the bottom of the screen.
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView();
  }, [latest]);
  useEffect(() => {
    if (solved) saveSolvedBlueprint(store, ticketSale.id);
  }, [solved, store]);
  useEffect(() => saveSession(store, session), [store, session]);

  async function run() {
    if (status === 'running') return;
    setStatus('running');
    try {
      const { targets, answeredWithin } = await evenings.play({ design, night });
      setStatus('idle');
      finished.current = true;
      dispatch({
        type: 'finish',
        run: { design, night, guess, result: { targets, answeredWithin } },
      });
    } catch {
      setStatus('failed');
    }
  }

  function goToDesign() {
    designRef.current?.focus({ preventScroll: true });
    designRef.current?.scrollIntoView();
  }

  const runName = night === 'second' ? 'Run the second night' : 'Run the evening';
  const metCount = latest?.result.targets.filter(({ isMet }) => isMet).length ?? 0;

  return (
    <article className="blueprint">
      <header className="blueprint__header">
        <a className="back-link" href={labsHref}>
          ← Labs
        </a>
        <h1 ref={headingRef} tabIndex={-1}>
          {ticketSale.title}
        </h1>
        <p>
          About {ticketSale.minutes} min. Change the design and run it as often as you like. Nothing
          is scored.
        </p>
      </header>
      <Brief />

      <div className="blueprint__work">
        <div className="blueprint__design" ref={designRef} tabIndex={-1}>
          {/* Fixed while an evening runs, so the results always belong to what's on screen. */}
          <fieldset className="blueprint__fields" disabled={status === 'running'}>
            <legend className="visually-hidden">Design and guess</legend>
            <DesignForm
              design={design}
              onChange={(change) => dispatch({ type: 'change', change })}
            />
            <GuessPicker
              guess={guess}
              onGuess={(next) => dispatch({ type: 'guess', guess: next })}
            />
          </fieldset>
        </div>

        <div className="blueprint__outcome" data-empty={!latest}>
          {latest ? (
            <section aria-labelledby="results-heading">
              <h2 id="results-heading" ref={resultsRef} tabIndex={-1}>
                {latest.night === 'second' ? 'The second night' : 'How the evening went'}:{' '}
                {metCount} of {latest.result.targets.length} targets met
              </h2>
              <p className="blueprint__next">
                {whatNext({
                  isPassed: meetsTargets(latest),
                  isSecond: latest.night === 'second',
                  isStale: !isSameDesign(design, latest.design),
                })}
              </p>
              <TargetList targets={latest.result.targets} before={compared} />
              {solved && <Walkthrough />}
              {report ? (
                <Results
                  key={latest.number}
                  run={latest}
                  report={report}
                  compared={compared && comparedReport && { run: compared, report: comparedReport }}
                />
              ) : (
                <p>
                  {evenings.hasFailed(latest)
                    ? 'This evening couldn’t be played again. Run it once more to see what happened.'
                    : 'Playing this evening again…'}
                </p>
              )}
              <RunList
                runs={runs}
                comparable={comparableRuns(session)}
                compared={compared}
                onCompare={(number) => dispatch({ type: 'compare', with: number })}
                onReuse={(change) => {
                  dispatch({ type: 'change', change });
                  goToDesign();
                }}
              />
              <button
                type="button"
                className="button button--quiet"
                onClick={() => {
                  dispatch({ type: 'start over' });
                  goToDesign();
                }}
              >
                Start over
              </button>
            </section>
          ) : (
            <section aria-labelledby="diagram-heading">
              <h2 id="diagram-heading">What the team built</h2>
              <SystemDiagram design={design} />
              <h3>What it has to do</h3>
              <TargetGoals />
            </section>
          )}
        </div>
      </div>

      <div className="run-bar">
        <p role="status" data-result={status === 'idle' && latest !== undefined}>
          {status === 'running'
            ? 'The evening is running…'
            : status === 'failed'
              ? 'The simulation didn’t start. Check your connection, then try again.'
              : latest
                ? `${metCount} of ${latest.result.targets.length} targets met`
                : 'Not run yet'}
        </p>
        {latest && (
          <button type="button" className="button button--quiet run-bar__back" onClick={goToDesign}>
            Change the design
          </button>
        )}
        <button
          type="button"
          className="button"
          aria-disabled={status === 'running'}
          onClick={() => void run()}
        >
          {runName}
        </button>
      </div>
    </article>
  );
}

interface LastRunState {
  isPassed: boolean;
  isSecond: boolean;
  isStale: boolean;
}

function whatNext({ isPassed, isSecond, isStale }: LastRunState): string {
  if (isStale) return 'You’ve changed the design since. Run it again to see the difference.';
  if (isPassed && isSecond)
    return 'Your design survived both nights. That’s the whole problem solved.';
  if (isPassed) {
    return 'Your design is ready for the second night. It’s busier, and something will stop working.';
  }
  if (isSecond) {
    return 'The first night went fine, and this one didn’t. Find out what changed, then repair the design.';
  }
  return 'Find out why in the evening below, then change the design and run it again.';
}

function GuessPicker({ guess, onGuess }: { guess: Guess | null; onGuess: (guess: Guess) => void }) {
  return (
    <fieldset className="decision guess">
      <legend>What will break first?</legend>
      <p>A guess, if you like. It isn’t scored.</p>
      <div className="guess__choices">
        {[...weakSpotIds, 'nothing' as const].map((id) => (
          <label key={id} className="choice">
            <input type="radio" name="guess" checked={guess === id} onChange={() => onGuess(id)} />
            <span>{id === 'nothing' ? 'Nothing' : weakSpotWording[id].name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
