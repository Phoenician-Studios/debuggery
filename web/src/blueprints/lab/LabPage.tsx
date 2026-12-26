import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { ClearableStore } from '../../bug-hunt/progress.ts';
import { countSolve, countStart } from '../../play-counts/countPlay.ts';
import { PartHeading } from '../../parts/PartHeading.tsx';
import { blueprintHref, labsHref } from '../../addresses/hrefs.ts';
import { usePageHeading } from '../../practice/usePageHeading.ts';
import { Step } from '../../system-design/StepSection.tsx';
import { useControlStyle, useIsTakenOver } from '../../useIsTakenOver.ts';
import { Workspace } from '../../workspace/Workspace.tsx';
import { nextInList } from '../../next-step/nextInList.ts';
import { LateNextStep, useNextStepAhead } from '../../next-step/LateNextStep.tsx';
import { blueprints, pageKind } from '../catalog.ts';
import { loadSolvedBlueprints, saveSolvedBlueprint } from '../solved.ts';
import { Brief } from './Brief.tsx';
import { Findings } from './Findings.tsx';
import { GuessPicker } from './GuessPicker.tsx';
import type { Lab, LabTypes, RushNames } from './lab.ts';
import { LateWalkthrough } from './LateWalkthrough.tsx';
import { momentToOpenAt, sampleAt } from './moments.ts';
import { Numbers } from './Numbers.tsx';
import { ReplayCharts } from './ReplayCharts.tsx';
import { RunList } from './RunList.tsx';
import { loadSession, saveSession } from './savedSession.ts';
import {
  comparableRuns,
  comparedRun,
  isSameDesign,
  isSolved,
  meetsTargets,
  newSession,
  nextRush,
  play,
  type Session,
  type SessionAction,
} from './session.ts';
import { TargetList } from './TargetList.tsx';
import { useReplay } from './useReplay.ts';
import { useReports } from './useReports.ts';
import '../blueprints.css';

interface LabPageProps<T extends LabTypes> {
  lab: Lab<T>;
  store: ClearableStore;
}

/** The page of any lab: its brief, the design, and everything a run shows. */
export function LabPage<T extends LabTypes>({ lab, store }: LabPageProps<T>) {
  type Design = T['design'];
  type Estimate = T['estimate'];
  const { summary, format, rushes, clockTime } = lab;
  const { EstimateForm, DesignForm, EstimateCheck, SystemDiagram, Evidence } = lab;
  const headingRef = usePageHeading(pageKind);
  useNextStepAhead();
  const isTakenOver = useIsTakenOver();
  const controlStyle = useControlStyle();
  const [saved, dispatch] = useReducer(
    (current: Session<Design, Estimate>, action: SessionAction<Design, Estimate>) =>
      play(current, action),
    store,
    (from) => loadSession(from, format),
  );
  const session = isTakenOver ? saved : newSession(format.firstDesign);
  const [status, setStatus] = useState<'idle' | 'running' | 'failed'>('idle');
  /** Counts fresh starts, so a new one also empties the fields nobody has checked yet. */
  const [fresh, setFresh] = useState(0);
  const designRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const { design, estimate, guess, runs } = session;
  const latest = runs.at(-1);
  const compared = comparedRun(session);
  const onScreen = useMemo(() => [latest, compared].filter((run) => !!run), [latest, compared]);
  const reports = useReports<Design, T['report']>(onScreen, lab.startRun);
  const report = latest && reports.reportOf(latest);
  const comparedReport = compared && reports.reportOf(compared);
  const samples = report?.samples ?? [];
  const replay = useReplay({
    id: report && latest?.number,
    sampleCount: samples.length,
    start: report ? momentToOpenAt(report.samples, report.weakSpots) : 0,
  });
  const sample = samples[replay.now];
  const timeRef = useRef<HTMLInputElement>(null);
  const rush = nextRush(session);
  const solved = isSolved(session);

  const next = nextInList(blueprints, summary.id, (id) => loadSolvedBlueprints(store).includes(id));

  const finished = useRef(false);
  useEffect(() => {
    // Someone who comes back starts at the top of the page, not at their last results.
    if (!finished.current) return;
    finished.current = false;
    focusAndShow(resultsRef.current);
  }, [latest]);
  useEffect(() => {
    if (solved) saveSolvedBlueprint(store, summary.id);
  }, [solved, store, summary]);
  useEffect(() => saveSession(store, format, saved), [store, format, saved]);

  async function run() {
    if (status === 'running') return;
    setStatus('running');
    try {
      const { targets, answeredWithin } = await reports.play({ design, rush });
      setStatus('idle');
      finished.current = true;
      const finish: SessionAction<Design, Estimate> = {
        type: 'finish',
        run: { design, rush, guess, result: { targets, answeredWithin } },
      };
      dispatch(finish);
      countStart(store, summary.id);
      if (!solved && isSolved(play(session, finish))) countSolve(store, summary.id);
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

  const runName = `Run the ${rush === 'second' ? rushes.second : rushes.any}`;
  const isStale = latest !== undefined && !isSameDesign(design, latest.design);
  const metCount = latest?.result.targets.filter(({ isMet }) => isMet).length ?? 0;

  const brief = (
    <>
      <a className="back-link" href={labsHref}>
        ← Labs
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {summary.title}
      </h1>
      <p className="blueprint__about">
        About {summary.minutes} min. Change the design and run it as often as you like. Nothing is
        scored.
      </p>
      <Brief
        key={fresh}
        hasRun={saved.runs.length > 0}
        requirements={lab.brief.requirements}
        numbers={
          <>
            {lab.brief.facts}
            <div style={controlStyle}>
              {/* Its fields start from the saved estimate, so it starts over once that's here. */}
              <EstimateForm
                key={String(isTakenOver)}
                estimate={estimate}
                onEstimate={(next) => dispatch({ type: 'estimate', estimate: next })}
              />
            </div>
          </>
        }
        calls={lab.brief.calls}
        onSkip={goToDesign}
      />
      <div className="blueprint__design" ref={designRef} tabIndex={-1}>
        {/* Fixed during a run, so the results always belong to what's on screen. */}
        <fieldset className="blueprint__fields" disabled={!isTakenOver || status === 'running'}>
          <legend className="visually-hidden">Design and guess</legend>
          <Step number={4}>
            {lab.brief.firstDesign}
            <noscript>
              <p>You need JavaScript to change the design and run it.</p>
            </noscript>
            <DesignForm
              design={design}
              onChange={(change) => dispatch({ type: 'change', change })}
            />
          </Step>
          <Step number={5}>
            <p>
              Put your design through the {rushes.any}. See what gives way first, repair it, and
              look at what the repair costs.
            </p>
            <GuessPicker
              weakSpots={lab.weakSpots}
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
        {latest.rush === 'second' ? `The ${rushes.second}` : `How the ${rushes.any} went`}:{' '}
        {metCount} of {latest.result.targets.length} targets met
      </h2>
      <p className="blueprint__next">
        {whatNext({
          isPassed: meetsTargets(latest),
          isSecond: latest.rush === 'second',
          isStale,
          rushes,
        })}
      </p>
      <TargetList promises={lab.promises} run={latest} compared={compared} />
      {report ? (
        <>
          <Findings
            wording={lab.weakSpots}
            weakSpots={report.weakSpots}
            guess={latest.guess}
            clockTime={clockTime}
            onShow={showMoment}
          />
          {estimate && (
            <EstimateCheck estimate={estimate} design={latest.design} samples={report.samples} />
          )}
        </>
      ) : (
        <p>
          {reports.hasFailed(latest)
            ? `This ${rushes.any} couldn’t be played again. Run it once more to see what happened.`
            : `Playing this ${rushes.any} again…`}
        </p>
      )}
    </section>
  ) : (
    <section aria-labelledby="targets-heading">
      <PartHeading kind="task" id="targets-heading">
        What must always be true
      </PartHeading>
      <p>However busy it gets. The other targets are next to the numbers.</p>
      <TargetList promises={lab.promises} />
    </section>
  );

  return (
    <div className="blueprint">
      <Workspace brief={brief} desk={desk} store={store}>
        <Numbers numbers={lab.numbers} patience={lab.patience} run={latest} compared={compared} />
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
            <h2 id="charts-heading">The whole {rushes.any}</h2>
            <ReplayCharts
              measurements={lab.measurements}
              period={rushes.any}
              clockTime={clockTime}
              report={report}
              compared={
                compared && comparedReport && { number: compared.number, report: comparedReport }
              }
              now={sample?.at ?? 0}
            />
          </section>
        )}
        <LateWalkthrough
          load={lab.loadWalkthrough}
          hasRun={latest !== undefined}
          isSolved={solved}
        />
        {solved && (
          <LateNextStep
            store={store}
            currentId={`lab:${summary.id}`}
            inList={next && { label: `Next lab: ${next.title}`, href: blueprintHref(next.id) }}
            finished="You’ve solved every lab."
          />
        )}
        {latest && report && (
          <section aria-labelledby="evidence-heading">
            <PartHeading kind="evidence" id="evidence-heading">
              What the {rushes.any} left behind
            </PartHeading>
            <Evidence key={latest.number} report={report} />
          </section>
        )}
        {latest && (
          <>
            <RunList
              numbers={lab.numbers}
              rushes={rushes}
              describe={lab.describe}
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
                dispatch({ type: 'start over', design: format.firstDesign });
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
            ? `The ${rushes.any} is running…`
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
          style={controlStyle}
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
  rushes: RushNames;
}

function whatNext({ isPassed, isSecond, isStale, rushes }: LastRunState): string {
  if (isStale) return 'You’ve changed the design since. Run it again to see the difference.';
  if (isPassed && isSecond) {
    return `Your design survived the ${rushes.second} too. That’s the whole problem solved. Below the charts is how to think it through.`;
  }
  if (isPassed) {
    return `Your design is ready for the ${rushes.second}. It’s busier, and something will stop working.`;
  }
  if (isSecond) {
    return `The ${rushes.first} went fine, and this one didn’t. Find out what changed, then repair the design.`;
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
