import { Fragment, useEffect, useId, useMemo, useReducer, useState } from 'react';
import { flushSync } from 'react-dom';
import { difficultyColors } from '../difficulty/difficulty.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import type { NextStop } from '../galaxy/nextStop.ts';
import type { LevelSummary, Probe, Recording } from '../levels/recording.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { Report } from '../parts/Report.tsx';
import { trackHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { MissPhrase } from '../miss/MissPhrase.tsx';
import { BuggyLine } from './BuggyLine.tsx';
import { CodeFile, codeLineId } from '../line-hunt/CodeFile.tsx';
import { ConfirmLine } from '../line-hunt/ConfirmLine.tsx';
import { comfortAfter, describeLatest, isRight, isStuck } from './feedback.ts';
import { FixChoices } from './FixChoices.tsx';
import { FixPanel } from './FixPanel.tsx';
import { FixTabPanel, FixTabs, type FixTab } from './FixTabs.tsx';
import { shuffleFixes } from './fixOrder.ts';
import { InspectMenu } from './InspectMenu.tsx';
import { LevelSteps } from './LevelSteps.tsx';
import { probeHitsId } from './ProbeHits.tsx';
import { currentScore, newRound, playMove, type RoundAction, type RoundState } from './round.ts';
import { isSameLine, type RoundStage } from '../line-hunt/line.ts';
import { practicedScore } from '../best-scores/bestScores.ts';
import type { ClearableStore } from '../storage/store.ts';
import { ScoredChoice } from '../scored-rounds/ScoredChoice.tsx';
import { scoringRules } from './scoring.ts';
import { useLessonLinksAhead } from '../lesson-links/LateLessonLinks.tsx';
import { SolvedPanel } from './SolvedPanel.tsx';
import { useLineSelection } from '../line-hunt/useLineSelection.ts';
import { usePointedProbe } from './usePointedProbe.ts';
import { ValueAtLine } from './ValueAtLine.tsx';
import { ValuesList } from './ValuesList.tsx';
import { WriteFix } from './WriteFix.tsx';
import { useHasDeskColumn } from '../workspace/useHasDeskColumn.ts';
import { Workspace } from '../workspace/Workspace.tsx';
import type { StartRun } from '../runner/useProjectRunner.ts';

export interface LevelScreenProps {
  level: Recording;
  /** Where the solved panel sends the player, or null when nothing is left. */
  next: NextStop<LevelSummary> | null;
  store: ClearableStore;
  /** Whether the player last chose to play for a score, or to practice. */
  startsScored: boolean;
  /** Whether the player gets that choice yet. */
  offersScore: boolean;
  onScoredChange: (isScored: boolean) => void;
  /** Called for every Probe opened and line selected, the first of which starts the round. */
  onAction: () => void;
  onSolved: (levelId: string, score: number) => void;
  /** Tests pass a fake Runner here. */
  startRun?: StartRun | undefined;
}

export function LevelScreen({
  level,
  next,
  store,
  startsScored,
  offersScore,
  onScoredChange,
  onAction,
  onSolved,
  startRun,
}: LevelScreenProps) {
  const [round, dispatch] = useReducer(
    (state: RoundState, action: RoundAction) => playMove(level, state, action),
    newRound,
  );
  const selection = useLineSelection(onAction);
  const [isScored, setIsScored] = useState(startsScored);
  // Solving the first bug brings the choice, but this round has been played without it.
  const [hasChoice, setHasChoice] = useState(offersScore);
  const [followedChoice, setFollowedChoice] = useState(startsScored);
  // Until the first move, the round follows a choice made in Settings or another tab.
  if (round.moves.length === 0) {
    if (followedChoice !== startsScored) {
      setFollowedChoice(startsScored);
      setIsScored(startsScored);
    }
    if (hasChoice !== offersScore) setHasChoice(offersScore);
  }
  const fixes = useMemo(() => shuffleFixes(level.fixes, level.id), [level]);
  const score = isScored ? currentScore(round) : practicedScore;
  const comfort = comfortAfter(round.moves, {
    hasUnopenedProbes: round.openedProbeIds.length < level.probes.length,
  });
  const isPlaying = round.stage !== 'solved';
  const isHunting = round.stage === 'find-the-line';
  // A beginner meets the choices before an editor.
  const [fixTab, setFixTab] = useState<FixTab>(level.difficulty === 'easy' ? 'pick' : 'write');
  const tabsId = useId();
  // On a phone the pinned bar would cover the line being typed, with the keyboard taking the rest.
  const isWriting =
    round.stage === 'pick-the-fix' && level.project !== undefined && fixTab === 'write';
  const hasDeskColumn = useHasDeskColumn();
  const pointed = usePointedProbe();
  const headingRef = usePageHeading();
  useLessonLinksAhead();

  useEffect(() => {
    if (round.stage === 'solved') onSolved(level.id, score);
    // Only the moment of solving matters; score and callbacks can't change after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round.stage]);

  // Without room for a list beside the code, what the player opens goes at its line instead.
  const opensInCode = isHunting && !hasDeskColumn;
  const probesInCode = level.probes.filter(
    ({ id }) => !isPlaying || (opensInCode && round.openedProbeIds.includes(id)),
  );

  function openProbe(probe: Probe) {
    flushSync(() => {
      dispatch({ type: 'open-probe', probeId: probe.id });
      onAction();
    });
    // The button is gone, so focus goes to the value it opened.
    const value = document.getElementById(probeHitsId(probe.id));
    value?.focus({ preventScroll: true });
    value?.scrollIntoView({ block: opensInCode ? 'center' : 'nearest' });
    if (hasDeskColumn) {
      document.getElementById(codeLineId(probe))?.scrollIntoView({ block: 'nearest' });
    }
  }

  const codeFile = (file: Recording['files'][number]) => (
    <CodeFile
      key={file.path}
      file={file}
      round={round}
      fault={level.fault}
      selection={selection}
      pointedLine={hasDeskColumn && isPlaying ? pointed.probe : null}
      aboveLine={(line) =>
        probesInCode
          .filter((probe) => isSameLine(probe, line))
          .map((probe) => (
            <ValueAtLine key={probe.id} probe={probe} code={file.lines[line.line - 1] ?? ''} />
          ))
      }
    />
  );
  const values = (
    <ValuesList
      probes={level.probes}
      openedProbeIds={round.openedProbeIds}
      isScored={isScored}
      pointed={pointed}
      onOpen={openProbe}
    />
  );
  // A new element per move, so two wrong lines in a row are shown and announced twice.
  const message = (
    <span
      key={round.moves.length}
      className={`feedback__message${isRight(round.moves.at(-1)) ? ' right-answer' : ''}`}
    >
      {comfort && <MissPhrase />}
      {describeLatest(round, isScored)}
      {comfort && <span className="feedback__comfort"> {comfort}</span>}
      {isStuck(round.moves) && (
        <span className="feedback__comfort">
          {' '}
          Stuck? <a href={trackHref('debugging')}>Learn how to find a bug</a>
        </span>
      )}
    </span>
  );
  const choices = (
    <FixChoices
      fixes={fixes}
      isScored={isScored}
      rejectedFixIds={round.wrongFixIds}
      onChoose={(fixId) => dispatch({ type: 'choose-fix', fixId })}
    />
  );

  return (
    <Workspace
      className="level"
      isDeskFirst={!isHunting}
      style={{ '--star': difficultyColors[level.difficulty] }}
      brief={
        <>
          <h1 ref={headingRef} tabIndex={-1}>
            {level.title}
          </h1>
          <p className="level__meta">
            {level.stack} · <DifficultyLabel difficulty={level.difficulty} /> · {level.minutes} min
          </p>
          <section
            className="bug-report part-card"
            data-part="report"
            aria-labelledby="bug-report-heading"
          >
            <PartHeading kind="report" id="bug-report-heading">
              Bug report
            </PartHeading>
            <Report>{level.bugReport}</Report>
          </section>
          {round.stage !== 'solved' && (
            <>
              <LevelSteps
                stage={round.stage}
                canWriteFix={level.project !== undefined}
                isScored={isScored}
              />
              {hasChoice && (
                <ScoredChoice
                  isScored={isScored}
                  isSettled={round.moves.length > 0}
                  about={`You start with ${scoringRules.startingScore} points. Inspecting a value or guessing wrong costs some.`}
                  onChange={(choice) => {
                    setIsScored(choice);
                    onScoredChange(choice);
                  }}
                />
              )}
            </>
          )}
        </>
      }
      desk={
        <>
          <div className={isPlaying && !isWriting ? 'status-bar status-bar--pinned' : 'status-bar'}>
            {isPlaying && (
              <p className="status-bar__score">
                {isScored ? (
                  <>
                    Score if you solve it now: <strong>{score}</strong>
                  </>
                ) : (
                  'Practice, not scored'
                )}
              </p>
            )}
            <p role="status" className="feedback">
              {!isHunting && message}
            </p>
          </div>
          {round.stage === 'solved' && (
            <SolvedPanel
              level={level}
              round={round}
              isScored={isScored}
              isFirstBug={!hasChoice}
              next={next}
              store={store}
              onScoredChange={onScoredChange}
            />
          )}
          {round.stage === 'pick-the-fix' && (
            <FixPanel
              foundLine={
                <dl className="bug-and-fix fix-panel__bug">
                  <BuggyLine level={level} />
                </dl>
              }
            >
              {level.project ? (
                <>
                  <FixTabs id={tabsId} selected={fixTab} onSelect={setFixTab} />
                  {fixTab === 'write' && (
                    <p className="hint">
                      Change the code so the tests pass. The visible tests run first, then hidden
                      tests check cases they don’t.
                      {isScored &&
                        ' Running costs nothing until the visible tests pass and a hidden one fails.'}
                    </p>
                  )}
                  <FixTabPanel id={tabsId} tab="pick" selected={fixTab}>
                    {choices}
                  </FixTabPanel>
                </>
              ) : (
                choices
              )}
            </FixPanel>
          )}
          {hasDeskColumn && isPlaying && values}
        </>
      }
    >
      <p className="level__prompt">{promptFor(round.stage, level, isScored)}</p>
      {level.files.map((file) => {
        const isFaulty = file.path === level.fault.file;
        if (!isFaulty || !level.project || round.stage !== 'pick-the-fix') return codeFile(file);
        return (
          <Fragment key={file.path}>
            <FixTabPanel id={tabsId} tab="write" selected={fixTab}>
              <WriteFix
                project={level.project}
                file={level.fault.file}
                faultLine={level.fault.line}
                onTested={(code, verdict) => dispatch({ type: 'test-written-fix', code, verdict })}
                startRun={startRun}
                code={codeFile(file)}
              />
            </FixTabPanel>
            {fixTab === 'pick' && codeFile(file)}
          </Fragment>
        );
      })}
      {!hasDeskColumn && round.stage === 'pick-the-fix' && values}
      {isHunting && (
        <ConfirmLine
          selection={selection}
          onConfirm={(line) => dispatch({ type: 'accuse-line', line })}
          reply={
            <p role="status" className="feedback">
              {message}
            </p>
          }
          aside={
            !hasDeskColumn && (
              <InspectMenu
                probes={level.probes}
                openedProbeIds={round.openedProbeIds}
                isScored={isScored}
                onOpen={openProbe}
              />
            )
          }
        >
          {hasDeskColumn
            ? 'Select a line. It only counts once you confirm it.'
            : 'Select a line, then confirm it.'}
        </ConfirmLine>
      )}
    </Workspace>
  );
}

/** What the code is there for right now. There's always one, so the code below it stays put. */
function promptFor(stage: RoundStage, { fault, leads }: Recording, isScored: boolean) {
  switch (stage) {
    case 'find-the-line':
      return (
        <>
          <strong>Which line has the bug?</strong>
          {isScored && (
            <>
              {' '}
              A wrong line costs {scoringRules.perWrongLine} points
              {leads && `, or ${scoringRules.perLead} if there was good reason to suspect it`}.
            </>
          )}
        </>
      );
    case 'pick-the-fix':
      return <strong className="right-answer">You found it on line {fault.line}.</strong>;
    case 'solved':
      return 'The code as it was, with every value recorded when it ran.';
  }
}
