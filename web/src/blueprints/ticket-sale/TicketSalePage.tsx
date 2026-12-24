import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { KeyValueStore } from '../../bug-hunt/progress.ts';
import { labsHref } from '../../practice/practiceRoute.ts';
import { usePageHeading } from '../../practice/usePageHeading.ts';
import { PartHeading } from '../../parts/PartHeading.tsx';
import { Workspace } from '../../workspace/Workspace.tsx';
import { ticketSale } from '../catalog.ts';
import { saveSolvedBlueprint } from '../solved.ts';
import { Brief } from './Brief.tsx';
import { DesignForm } from './DesignForm.tsx';
import { EstimateCheck } from './EstimateCheck.tsx';
import { Evidence } from './Evidence.tsx';
import { Findings } from './Findings.tsx';
import { GuessPicker } from './GuessPicker.tsx';
import { momentToOpenAt, sampleAt } from './moments.ts';
import { Numbers } from './Numbers.tsx';
import { ReplayCharts } from './ReplayCharts.tsx';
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
} from './session.ts';
import { Step } from './StepSection.tsx';
import { SystemDiagram } from './SystemDiagram.tsx';
import { TargetList } from './TargetList.tsx';
import { useEvenings } from './useEvenings.ts';
import { useReplay } from './useReplay.ts';
import { Walkthrough } from './Walkthrough.tsx';
import { clockTime } from './words.ts';
import '../blueprints.css';

interface TicketSalePageProps {
  store: KeyValueStore;
  startEvening?: StartEvening | undefined;
}

export function TicketSalePage({ store, startEvening = runEvening }: TicketSalePageProps) {
  const headingRef = usePageHeading();
  const [session, dispatch] = useReducer(play, store, loadSession);
  const [status, setStatus] = useState<'idle' | 'running' | 'failed'>('idle');
  /** Counts fresh starts, so a new one also empties the fields nobody has checked yet. */
  const [fresh, setFresh] = useState(0);
  const designRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const { design, estimate, guess, runs } = session;
  const latest = runs.at(-1);
  const compared = comparedRun(session);
  const onScreen = useMemo(() => [latest, compared].filter((run) => !!run), [latest, compared]);
  const evenings = useEvenings(onScreen, startEvening);
  const report = latest && evenings.reportOf(latest);
  const comparedReport = compared && evenings.reportOf(compared);
  const samples = report?.samples ?? [];
  const replay = useReplay({
    id: report && latest?.number,
    sampleCount: samples.length,
    start: report ? momentToOpenAt(report.samples, report.weakSpots) : 0,
  });
  const sample = samples[replay.now];
  const timeRef = useRef<HTMLInputElement>(null);
  const night = nextNight(session);
  const solved = isSolved(session);

  const finished = useRef(false);
  useEffect(() => {
    // Someone who comes back starts at the top of the page, not at their last results.
    if (!finished.current) return;
    finished.current = false;
    focusAndShow(resultsRef.current);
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
    focusAndShow(designRef.current);
  }

  /** Moving to the slider also brings the diagram into view. */
  function showMoment(at: number) {
    replay.show(sampleAt(samples, at));
    timeRef.current?.focus();
  }

  const runName = night === 'second' ? 'Run the second night' : 'Run the evening';
  const isStale = latest !== undefined && !isSameDesign(design, latest.design);
  const metCount = latest?.result.targets.filter(({ isMet }) => isMet).length ?? 0;

  const brief = (
    <>
      <a className="back-link" href={labsHref}>
        ← Labs
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {ticketSale.title}
      </h1>
      <p className="blueprint__about">
        About {ticketSale.minutes} min. Change the design and run it as often as you like. Nothing
        is scored.
      </p>
      <Brief
        key={fresh}
        hasRun={runs.length > 0}
        estimate={estimate}
        onEstimate={(next) => dispatch({ type: 'estimate', estimate: next })}
        onSkip={goToDesign}
      />
      <div className="blueprint__design" ref={designRef} tabIndex={-1}>
        {/* Fixed while an evening runs, so the results always belong to what's on screen. */}
        <fieldset className="blueprint__fields" disabled={status === 'running'}>
          <legend className="visually-hidden">Design and guess</legend>
          <Step number={4}>
            <p>
              The team drew the simplest thing, for a quiet week: one server and a small database.
              Follow one visitor through it, from the map to the ticket. Then change what you want.
            </p>
            <DesignForm
              design={design}
              onChange={(change) => dispatch({ type: 'change', change })}
            />
          </Step>
          <Step number={5}>
            <p>
              Run an evening against your design. See what gives way first, repair it, and look at
              what the repair costs.
            </p>
            <GuessPicker
              guess={guess}
              onGuess={(next) => dispatch({ type: 'guess', guess: next })}
            />
          </Step>
        </fieldset>
      </div>
    </>
  );

  const desk = latest ? (
    <section aria-labelledby="results-heading">
      <h2 id="results-heading" ref={resultsRef} tabIndex={-1}>
        {latest.night === 'second' ? 'The second night' : 'How the evening went'}: {metCount} of{' '}
        {latest.result.targets.length} targets met
      </h2>
      <p className="blueprint__next">
        {whatNext({
          isPassed: meetsTargets(latest),
          isSecond: latest.night === 'second',
          isStale,
        })}
      </p>
      <TargetList run={latest} compared={compared} />
      {report ? (
        <>
          <Findings weakSpots={report.weakSpots} guess={latest.guess} onShow={showMoment} />
          {estimate && (
            <EstimateCheck estimate={estimate} design={latest.design} samples={report.samples} />
          )}
        </>
      ) : (
        <p>
          {evenings.hasFailed(latest)
            ? 'This evening couldn’t be played again. Run it once more to see what happened.'
            : 'Playing this evening again…'}
        </p>
      )}
    </section>
  ) : (
    <section aria-labelledby="targets-heading">
      <PartHeading kind="task" id="targets-heading">
        What must always be true
      </PartHeading>
      <p>However busy it gets. The other three targets are the goals next to the numbers.</p>
      <TargetList />
    </section>
  );

  return (
    <div className="blueprint">
      <Workspace brief={brief} desk={desk} store={store}>
        <Numbers run={latest} compared={compared} />
        <section className="blueprint__system" aria-labelledby="diagram-heading">
          <h2 id="diagram-heading">
            {latest ? `The system in run ${latest.number}` : 'What the team built'}
            {isStale && ', before your change'}
          </h2>
          {latest && report && (
            <div className="replay__time">
              <button type="button" className="button button--quiet" onClick={replay.toggle}>
                {replay.isPlaying ? 'Pause' : 'Play'}
              </button>
              <strong>{clockTime(sample?.at ?? 0)}</strong>
              <input
                ref={timeRef}
                type="range"
                min={0}
                max={samples.length - 1}
                value={replay.now}
                aria-label="Time"
                aria-valuetext={clockTime(sample?.at ?? 0)}
                onChange={(event) => replay.show(Number(event.target.value))}
              />
            </div>
          )}
          <SystemDiagram design={latest?.design ?? design} sample={sample} isOutdated={isStale} />
        </section>

        {latest && report && (
          <section aria-labelledby="charts-heading">
            <h2 id="charts-heading">The whole evening</h2>
            <ReplayCharts
              report={report}
              compared={
                compared && comparedReport && { number: compared.number, report: comparedReport }
              }
              now={sample?.at ?? 0}
            />
          </section>
        )}
        {solved && <Walkthrough />}
        {latest && report && (
          <section aria-labelledby="evidence-heading">
            <PartHeading kind="evidence" id="evidence-heading">
              What the evening left behind
            </PartHeading>
            <Evidence key={latest.number} {...report} />
          </section>
        )}
        {latest && (
          <>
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
              disabled={status === 'running'}
              onClick={() => {
                dispatch({ type: 'start over' });
                setFresh((count) => count + 1);
                goToDesign();
              }}
            >
              Delete my runs and start over
            </button>
          </>
        )}
      </Workspace>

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
    </div>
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
    return 'Your design survived both nights. That’s the whole problem solved. Below the charts is how to think it through.';
  if (isPassed) {
    return 'Your design is ready for the second night. It’s busier, and something will stop working.';
  }
  if (isSecond) {
    return 'The first night went fine, and this one didn’t. Find out what changed, then repair the design.';
  }
  return 'Find out why in the replay, then change the design and run it again.';
}

/** Focus alone can leave something at the bottom of the screen, where only its first line shows. */
function focusAndShow(element: HTMLElement | null) {
  if (!element) return;
  element.focus({ preventScroll: true });
  const { top } = element.getBoundingClientRect();
  const isNearTop = top >= 0 && top < window.innerHeight / 2;
  if (!isNearTop) element.scrollIntoView();
}
