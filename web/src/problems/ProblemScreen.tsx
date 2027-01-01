import { Workspace } from '../workspace/Workspace.tsx';
import { useRef, useState } from 'react';
import type { ClearableStore } from '../storage/store.ts';
import { countSolve, countStart } from '../play-counts/countPlay.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { colorCode } from '../code/colorCode.ts';
import { EditorWhenLoaded } from '../editor/EditorWhenLoaded.tsx';
import { RunBar } from '../editor/RunBar.tsx';
import type { LanguageId } from '../languages/languages.ts';
import { useSavedLanguage } from '../languages/useSavedLanguage.ts';
import { lessonsIn } from '../catalog/lessons.ts';
import { inReadersLanguage } from '../catalog/inLanguage.ts';
import { LessonLinks } from '../lesson-links/LessonLinks.tsx';
import { NextStep } from '../next-step/NextStep.tsx';
import { SaveInvitation } from '../account/SaveInvitation.tsx';
import { getsThePhrase } from '../miss/miss.ts';
import { MissPhrase } from '../miss/MissPhrase.tsx';
import { problemHref } from '../addresses/hrefs.ts';
import { Prose } from '../practice/Prose.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { allPassed } from '../runner/project.ts';
import { ConsoleOutput, StoppedEarly, summarize } from '../runner/RunReport.tsx';
import { runProject } from '../runner/runProject.ts';
import { queryPath } from '../runner/sql/paths.ts';
import { megabytes } from '../runner/sql/postgresFiles.ts';
import { runQuery } from '../runner/sql/runQuery.ts';
import { useProjectRunner, type StartRun } from '../runner/useProjectRunner.ts';
import type { StartTypeChecker } from '../typecheck/useTypeErrors.ts';
import { useControlStyle, useIsTakenOver } from '../useIsTakenOver.ts';
import { pageKindOf, problems } from '../catalog/problems.ts';
import { Hints } from './Hints.tsx';
import { describeConcepts, lessonsBefore, lessonsBehind, trackFor } from './ideas.ts';
import { LessonNames } from './LessonNames.tsx';
import { loadDraft, loadSolved, saveDraft, saveSolved } from '../problem-notebook/notebook.ts';
import { nextStep } from './nextStep.ts';
import { projectFor, solutionPath, type Problem } from './problem.ts';
import { Solution } from './Solution.tsx';
import { SolvedProblem } from './SolvedProblem.tsx';
import { TestResults } from './TestResults.tsx';
import { TypeScriptEditor } from './TypeScriptEditor.tsx';
import { whereToGo } from './whereToGo.ts';

const suspectsInSql = 'a join without a condition, or a recursive query that never ends';

export interface ProblemScreenProps {
  problem: Problem;
  store: ClearableStore;
  onSolved?: (() => void) | undefined;
  startRun?: StartRun | undefined;
  startTypeChecker?: StartTypeChecker | undefined;
}

export function ProblemScreen({
  problem,
  store,
  onSolved,
  startRun,
  startTypeChecker,
}: ProblemScreenProps) {
  const headingRef = usePageHeading(pageKindOf(problem));
  const isTakenOver = useIsTakenOver();
  const controlStyle = useControlStyle();
  const barRef = useRef<HTMLDivElement>(null);
  const [language] = useSavedLanguage(store);
  const [code, setCode] = useState(() => loadDraft(store, problem.id) ?? problem.starter);
  /** What's in the editor right now. `code` is only up to date once React has drawn the page again. */
  const latestCode = useRef(code);
  /** Counts the times the player started over, to give the editor a fresh copy. */
  const [restarts, setRestarts] = useState(0);
  const [failedRuns, setFailedRuns] = useState(0);
  const isSql = problem.language === 'sql';
  const { result, isRunning, waitsFor, run, clear } = useProjectRunner(
    startRun ?? (isSql ? runQuery : runProject),
  );
  const isSolved = result !== null && !isRunning && allPassed(result);
  const everSolved = isSolved || (isTakenOver && loadSolved(store).includes(problem.id));
  const shownCode = isTakenOver ? code : problem.starter;

  const next = whereToGo(problems, [...loadSolved(store), problem.id], problem.id);

  function edit(newCode: string) {
    latestCode.current = newCode;
    setCode(newCode);
    saveDraft(store, problem.id, newCode);
  }

  async function runTests() {
    if (!allPassed(await run(projectFor(problem, latestCode.current)))) {
      setFailedRuns((count) => count + 1);
      return;
    }
    saveSolved(store, problem.id);
    countSolve(store, problem.id);
    onSolved?.();
  }

  function startOver() {
    edit(problem.starter);
    setRestarts(restarts + 1);
    clear();
  }

  const editorProps = {
    barRef,
    copy: restarts,
    label: 'Your code',
    initialCode: code,
    colored: colorCode(shownCode, problem.language),
    onChange: (newCode: string) => {
      edit(newCode);
      countStart(store, problem.id);
    },
    onRun: () => void runTests(),
  };

  return (
    <Workspace
      className="problem"
      brief={
        <>
          <h1 ref={headingRef} tabIndex={-1}>
            {problem.title}
          </h1>
          <p className="practice-card__meta">
            <DifficultyLabel difficulty={problem.difficulty} />
            {` · ${describeConcepts(problem, everSolved)}`}
          </p>
          <Prose markdown={problem.brief} />
          <LessonsBefore problem={problem} language={language} />
          <Hints hints={problem.hints} />
        </>
      }
    >
      <p className="problem__prompt">
        {isSql ? (
          <>
            <strong>Write one query for PostgreSQL, then run the tests.</strong> The first run
            downloads PostgreSQL to your browser, which is {megabytes}&nbsp;MB. Nothing is scored,
            so run the tests as often as you like.
          </>
        ) : (
          <>
            <strong>Write your code in TypeScript, then run the tests.</strong> Nothing is scored,
            so run them as often as you like.
          </>
        )}
      </p>
      <noscript>
        <p>You need JavaScript to write and run code here.</p>
      </noscript>
      {isSql ? (
        <EditorWhenLoaded {...editorProps} fileName={queryPath} language="sql" />
      ) : (
        <TypeScriptEditor
          {...editorProps}
          fileName={solutionPath}
          code={code}
          startTypeChecker={startTypeChecker}
        />
      )}
      <RunBar
        ref={barRef}
        style={controlStyle}
        status={
          <>
            {isRunning && (waitsFor ? `Waiting for ${waitsFor}…` : 'Running…')}
            {!isRunning && result && (
              <>
                {!isSolved && getsThePhrase(failedRuns) && <MissPhrase />}
                <span>{summarize(result)}</span>{' '}
                <span className="problem__next-step">{nextStep(result)}</span>
              </>
            )}
          </>
        }
      >
        <button type="button" className="button" onClick={() => void runTests()}>
          Run the tests
        </button>
        <button
          type="button"
          className="button button--quiet"
          onClick={startOver}
          disabled={shownCode === problem.starter}
        >
          Start over
        </button>
      </RunBar>
      {!isRunning && result && (
        <>
          <StoppedEarly outcome={result.outcome} {...(isSql && { suspects: suspectsInSql })} />
          {isSolved ? (
            <details className="problem__passed">
              <summary>See the tests</summary>
              <TestResults tests={result.tests} hints={problem.testHints} />
            </details>
          ) : (
            <TestResults tests={result.tests} hints={problem.testHints} />
          )}
          <ConsoleOutput logs={result.logs} />
        </>
      )}
      {everSolved && <SolvedProblem problem={problem} />}
      {everSolved && (
        <NextStep
          store={store}
          currentId={`problem:${problem.id}`}
          inList={next && { label: `Next: ${next.title}`, href: problemHref(next.id) }}
          finished="That was the last one. You’ve solved every problem."
        >
          <LessonLinks
            lessonIds={lessonsBehind(problem, lessonsIn(trackFor(problem))).map(
              (lesson) => inReadersLanguage(lesson, language).id,
            )}
            store={store}
          />
          <SaveInvitation store={store} currentId={`problem:${problem.id}`} />
        </NextStep>
      )}
      <div className="problem__extras">
        <VisibleTests problem={problem} />
        <Solution problem={problem} isSolved={everSolved} store={store} />
      </div>
    </Workspace>
  );
}

function VisibleTests({ problem }: { problem: Problem }) {
  return (
    <details>
      <summary>Read the visible tests</summary>
      <CodeViewer
        label="Visible tests"
        lines={colorCode(problem.visibleTest.trimEnd(), problem.language)}
      />
    </details>
  );
}

function LessonsBefore({ problem, language }: { problem: Problem; language: LanguageId }) {
  const lessons = lessonsBefore(problem, lessonsIn(trackFor(problem)));
  if (lessons.length === 0) return null;
  return (
    <p>
      New to this? Read <LessonNames lessons={lessons} language={language} />.
    </p>
  );
}
