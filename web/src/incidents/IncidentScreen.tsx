import { useEffect, useMemo, useRef, useState } from 'react';
import { difficultyColors } from '../difficulty/difficulty.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { useLessonLinksAhead } from '../lesson-links/LateLessonLinks.tsx';
import { MissPhrase } from '../miss/MissPhrase.tsx';
import { getsThePhrase } from '../miss/miss.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { Report } from '../parts/Report.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { hashString, seededRandom } from '../random.ts';
import type { ClearableStore } from '../storage/store.ts';
import { hasStarted, type CaseFile } from './caseFile.ts';
import { pageKind } from '../catalog/incidents.ts';
import { ChoiceList } from './ChoiceList.tsx';
import { CodeEvidence } from './CodeEvidence.tsx';
import { DatabaseEvidence } from './DatabaseEvidence.tsx';
import { Debrief } from './Debrief.tsx';
import { DeploysEvidence } from './DeploysEvidence.tsx';
import { EvidenceContents } from './EvidenceContents.tsx';
import { describeLatest, isMiss, isRight } from './feedback.ts';
import { FixTests } from './FixTests.tsx';
import { FollowBar } from './FollowBar.tsx';
import type { Following } from './following.ts';
import { HintList } from './HintList.tsx';
import {
  currentScore,
  isPinned,
  latestFix,
  replay,
  type Investigation,
  type InvestigationAction,
} from './investigation.ts';
import { LogsEvidence } from './LogsEvidence.tsx';
import { dayAndTime } from './moments.ts';
import { buildTrail, countMentions, findNames } from './names.ts';
import { Notes } from './Notes.tsx';
import { PinList } from './PinList.tsx';
import type { PinBoard } from './pins.ts';
import type { IncidentRecording } from '../catalog/incidentRecording.ts';
import { costs } from './scoring.ts';
import { StartOver } from './StartOver.tsx';
import { QueryPlans } from './QueryPlans.tsx';
import { Steps } from './Steps.tsx';
import { Trail } from './Trail.tsx';
import { useNotesTrip } from './useNotesTrip.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { Tabs, type Tab } from '../evidence/Tabs.tsx';
import { Workspace } from '../workspace/Workspace.tsx';
import './incidents.css';

export interface IncidentScreenProps {
  incident: IncidentRecording;
  /** What the player had done when the page opened. */
  caseFile: CaseFile;
  store: ClearableStore;
  onChange: (caseFile: CaseFile) => void;
  onStartOver: () => void;
  /** An easy bug for someone who'd rather start there, or null when they're all solved. */
  easierBug: { href: string } | null;
  /** Called for everything the player does that's worth keeping, the first of which is the start. */
  onAction: () => void;
  onResolved: (incidentId: string, score: number) => void;
}

type EvidenceKind = 'logs' | 'database' | 'deploys' | 'code';

export function IncidentScreen({
  incident,
  caseFile,
  store,
  onChange,
  onStartOver,
  easierBug,
  onAction,
  onResolved,
}: IncidentScreenProps) {
  const [actions, setActions] = useState(caseFile.actions);
  const [notes, setNotes] = useState(caseFile.notes);
  const investigation = useMemo(() => replay(incident, actions), [incident, actions]);
  function dispatch(action: InvestigationAction) {
    setActions((earlier) => [...earlier, action]);
    onAction();
  }
  const [evidence, setEvidence] = useState<EvidenceKind>('logs');
  const [followed, setFollowed] = useState<string | null>(null);
  const names = useMemo(() => findNames(incident), [incident]);
  const headingRef = usePageHeading(pageKind);
  const isTakenOver = useIsTakenOver();
  const [isFromBuild] = useState(!isTakenOver);
  useLessonLinksAhead();
  const { stage, moves } = investigation;
  const [firstStage] = useState(stage);
  const isNewStage = stage !== firstStage;
  const score = currentScore(investigation);
  const statusRef = useRef<HTMLDivElement>(null);
  const { buttonRef, notesRef, evidenceRef, goToNotes, goBack } = useNotesTrip();
  const triedFix = latestFix(incident, investigation);
  const misses = moves.filter(isMiss).length;
  const isLatestPhrased = isMiss(moves.at(-1)) && getsThePhrase(misses);

  useEffect(() => {
    if (stage === 'resolved' && isNewStage) onResolved(incident.id, score);
    // Only the moment it's resolved matters. The score and the callback can't change after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  useEffect(() => {
    onChange({ actions, notes });
    // Saving is only due when one of these changes, whatever the callback is by then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actions, notes]);

  // The player may have picked from the end of a long list, with the answer out of view above it.
  useEffect(() => {
    if (triedFix) statusRef.current?.scrollIntoView({ block: 'nearest' });
  }, [triedFix]);

  const pinBoard: PinBoard = {
    isPinned: (pinId) => isPinned(investigation, pinId),
    toggle: (pin) => dispatch({ type: 'toggle-pin', pin }),
  };
  const following: Following = {
    names,
    current: followed,
    toggle: (name) => setFollowed(name === followed ? null : name),
  };
  const mentions = followed === null ? null : countMentions(incident, followed);
  const mentionsIn = (kind: Exclude<EvidenceKind, 'code'>) =>
    mentions ? { value: mentions[kind], of: `with ${followed}` } : undefined;
  const tabs: Tab<EvidenceKind>[] = [
    {
      id: 'logs',
      name: 'Logs',
      count: mentionsIn('logs'),
      content: (
        <LogsEvidence
          guide={incident.guide}
          logs={incident.logs}
          pinBoard={pinBoard}
          following={following}
        />
      ),
    },
    {
      id: 'database',
      name: 'Database',
      count: mentionsIn('database'),
      content: (
        <>
          <DatabaseEvidence
            about={incident.guide.database}
            tables={incident.tables}
            pinBoard={pinBoard}
            following={following}
          />
          {incident.plans && (
            <QueryPlans
              about={incident.guide.plans}
              plans={incident.plans}
              pinBoard={pinBoard}
              following={following}
            />
          )}
        </>
      ),
    },
    {
      id: 'deploys',
      name: 'Deploys',
      count: mentionsIn('deploys'),
      content: (
        <DeploysEvidence deploys={incident.deploys} pinBoard={pinBoard} following={following} />
      ),
    },
    {
      id: 'code',
      name: 'Code',
      content: (
        <CodeEvidence
          incident={incident}
          investigation={investigation}
          onSelectLine={onAction}
          onAccuse={(line) => dispatch({ type: 'accuse-line', line })}
        />
      ),
    },
  ];

  return (
    <Workspace
      className="incident"
      style={{ '--star': difficultyColors[incident.difficulty] }}
      // The alert stays where it is while somebody reads it, until they get to another step.
      isDeskFirst={stage !== 'find-the-cause' && (isNewStage || !isFromBuild)}
      brief={
        <>
          <h1 ref={headingRef} tabIndex={-1}>
            {incident.title}
          </h1>
          <p className="incident__about">
            <DifficultyLabel difficulty={incident.difficulty} /> · about {incident.minutes} min
            {easierBug && (
              <>
                {' '}
                · <a href={easierBug.href}>Start with a smaller bug</a>
              </>
            )}
          </p>
          <section className="alert part-card" data-part="report" aria-labelledby="alert-heading">
            <PartHeading kind="report" id="alert-heading">
              The alert
            </PartHeading>
            <p className="alert__from">
              <span>{incident.alert.from}</span>
              <span>{dayAndTime(incident.alert.at)}</span>
            </p>
            <Report>{incident.alert.message}</Report>
          </section>
          <Steps stage={isTakenOver ? stage : 'find-the-cause'} />
        </>
      }
      desk={
        isTakenOver && (
          <>
            {stage !== 'resolved' && (
              <div ref={statusRef} className="incident__status">
                <p className="incident__score">
                  Score if you solve it now: <strong>{score}</strong>
                </p>
                {stage === 'find-the-cause' && (
                  <button
                    ref={buttonRef}
                    type="button"
                    className="button button--quiet incident__trip"
                    onClick={goToNotes}
                  >
                    Notes and hints
                  </button>
                )}
                <p role="status" className="feedback">
                  {/* A new element per move, so two of the same in a row are both announced. */}
                  <span
                    key={moves.length}
                    className={`feedback__message${isRight(moves.at(-1)) ? ' right-answer' : ''}`}
                  >
                    {isLatestPhrased && <MissPhrase />}
                    {describeLatest(investigation)}
                  </span>
                </p>
              </div>
            )}
            {triedFix && <FixTests tests={triedFix.tests} />}
            <Question
              incident={incident}
              investigation={investigation}
              dispatch={dispatch}
              isNew={isNewStage}
            />
            {stage !== 'resolved' && (
              <Notes
                headingRef={notesRef}
                notes={notes}
                onChange={(newNotes) => {
                  setNotes(newNotes);
                  onAction();
                }}
              />
            )}
            {(stage !== 'resolved' || investigation.pins.length > 0) && (
              <PinList pins={investigation.pins} onRemove={pinBoard.toggle} />
            )}
            {stage === 'find-the-cause' && (
              <>
                <HintList
                  hints={incident.hints}
                  openedCount={investigation.hintsOpened}
                  onOpen={() => dispatch({ type: 'open-hint' })}
                />
                <button
                  type="button"
                  className="button button--quiet incident__trip"
                  onClick={goBack}
                >
                  Back to the evidence
                </button>
              </>
            )}
            {hasStarted({ actions, notes }) && <StartOver onConfirm={onStartOver} />}
          </>
        )
      }
    >
      {isTakenOver ? (
        <>
          {stage === 'resolved' && (
            <Debrief
              incident={incident}
              investigation={investigation}
              notes={notes}
              store={store}
              isNew={isNewStage}
            />
          )}
          <section aria-labelledby="evidence-heading">
            <h2 id="evidence-heading" className="visually-hidden" ref={evidenceRef} tabIndex={-1}>
              Evidence
            </h2>
            <FollowBar {...following} />
            <Tabs label="Evidence" tabs={tabs} current={evidence} onChange={setEvidence} />
            {followed !== null && (
              <Trail name={followed} entries={buildTrail(incident, followed)} />
            )}
          </section>
        </>
      ) : (
        <EvidenceContents incident={incident} />
      )}
    </Workspace>
  );
}

interface QuestionProps {
  incident: IncidentRecording;
  investigation: Investigation;
  dispatch: (action: InvestigationAction) => void;
  isNew: boolean;
}

/** The answers to choose from, in the steps that have any. The cause is found in the evidence. */
function Question({ incident, investigation, dispatch, isNew }: QuestionProps) {
  const fixes = useMemo(() => inFixedOrder(incident.fixes, incident.id), [incident]);
  const preventions = useMemo(() => inFixedOrder(incident.preventions, incident.id), [incident]);

  switch (investigation.stage) {
    case 'find-the-cause':
    case 'resolved':
      return null;
    case 'pick-the-fix':
      return (
        <ChoiceList
          key="fix"
          question="How would you fix the cause?"
          choices={fixes}
          ruledOut={Object.fromEntries(
            incident.fixes
              .filter(({ id }) => investigation.wrongFixIds.includes(id))
              .map(({ id, result }) => [id, result]),
          )}
          onChoose={(fixId) => dispatch({ type: 'choose-fix', fixId })}
          isNew={isNew}
        >
          Pick the one that fixes it for good. We ran the code with each of them, and a wrong pick
          costs {costs['wrong-fix']} points. On a real call, rolling back is often the right first
          move, because it buys you time. It doesn’t help if the old code can’t work with a database
          change you’ve made since, and it doesn’t repair data that’s already wrong.
        </ChoiceList>
      );
    case 'prevent-it':
      return (
        <ChoiceList
          key="prevention"
          question="What would you do first, so it doesn’t happen again?"
          choices={preventions}
          onChoose={(preventionId) => dispatch({ type: 'choose-prevention', preventionId })}
          isNew={isNew}
        >
          There’s more than one good answer, and you get one pick. You’ll see what each of them
          gives you and what it costs.
        </ChoiceList>
      );
  }
}

/** Shuffled, because the files list the right answer first, but the same for everyone. */
function inFixedOrder<T extends { id: string }>(items: readonly T[], seed: string): T[] {
  const random = seededRandom(hashString(seed));
  return items
    .map((item) => ({ item, place: random() }))
    .sort((a, b) => a.place - b.place)
    .map(({ item }) => item);
}
