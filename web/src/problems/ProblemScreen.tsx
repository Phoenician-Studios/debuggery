import { Workspace } from '../workspace/Workspace.tsx';
import { useState } from 'react';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { countSolve, countStart } from '../play-counts/countPlay.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { colorCode } from '../editor/colorCode.ts';
import { EditorWhenLoaded } from '../editor/EditorWhenLoaded.tsx';
import type { LanguageId } from '../languages/languages.ts';
import { useSavedLanguage } from '../languages/useSavedLanguage.ts';
import { lessonsIn } from '../lessons/catalog.ts';
import { inReadersLanguage } from '../lessons/inLanguage.ts';
import { LessonLinks } from '../lessons/LessonLinks.tsx';
import { NextStep } from '../next-step/NextStep.tsx';
import { SaveInvitation } from '../next-step/SaveInvitation.tsx';
import { getsThePhrase } from '../miss/miss.ts';
import { MissPhrase } from '../miss/MissPhrase.tsx';
import { problemHref } from '../addresses/hrefs.ts';
import { Prose } from '../practice/Prose.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { allPassed } from '../runner/project.ts';
import { ConsoleOutput, StoppedEarly, summarize } from '../runner/RunReport.tsx';
import { useProjectRunner, type StartRun } from '../runner/useProjectRunner.ts';
import { TypeErrors } from '../typecheck/TypeErrors.tsx';
import { useTypeErrors, type StartTypeChecker } from '../typecheck/useTypeErrors.ts';
import { useControlStyle, useIsTakenOver } from '../useIsTakenOver.ts';
import { pageKind, problems } from './catalog.ts';
import { Hints } from './Hints.tsx';
import { describeConcepts, lessonsBefore, lessonsBehind } from './ideas.ts';
import { LessonNames } from './LessonNames.tsx';
import { loadDraft, loadSolved, saveDraft, saveSolved } from './notebook.ts';
import { nextStep } from './nextStep.ts';
import { projectFor, solutionPath, type Problem } from './problem.ts';
import { Solution } from './Solution.tsx';
import { SolvedProblem } from './SolvedProblem.tsx';
import { TestResults } from './TestResults.tsx';
import { whereToGo } from './whereToGo.ts';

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
  const headingRef = usePageHeading(pageKind);
  const isTakenOver = useIsTakenOver();
  const controlStyle = useControlStyle();
  const [language] = useSavedLanguage(store);
  const [code, setCode] = useState(() => loadDraft(store, problem.id) ?? problem.starter);
  /** Counts the times the player started over, to give the editor a fresh copy. */
  const [restarts, setRestarts] = useState(0);
  const [failedRuns, setFailedRuns] = useState(0);
  const { result, isRunning, run, clear } = useProjectRunner(startRun);
  const types = useTypeErrors(code, startTypeChecker);
  const isSolved = result !== null && !isRunning && allPassed(result);
  const everSolved = isSolved || (isTakenOver && loadSolved(store).includes(problem.id));
  const shownCode = isTakenOver ? code : problem.starter;

  const next = whereToGo(problems, [...loadSolved(store), problem.id], problem.id);

  function edit(newCode: string) {
    setCode(newCode);
    saveDraft(store, problem.id, newCode);
  }

  async function runTests() {
    if (!allPassed(await run(projectFor(problem, code)))) {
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
        <strong>Write your code in TypeScript, then run the tests.</strong> Nothing is scored, so
        run them as often as you like.
      </p>
      <noscript>
        <p>You need JavaScript to write and run code here.</p>
      </noscript>
      <EditorWhenLoaded
        copy={restarts}
        label="Your code"
        fileName={solutionPath}
        initialCode={code}
        colored={colorCode(shownCode, 'typescript')}
        onChange={(newCode) => {
          edit(newCode);
          countStart(store, problem.id);
        }}
        onRun={() => void runTests()}
        marks={types.status === 'checked' && types.code === code ? types.errors : undefined}
      />
      <TypeErrors report={types} />
      <div className="problem__actions" style={controlStyle}>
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
      </div>

      <p role="status" className="problem__status">
        {isRunning && 'Running…'}
        {!isRunning && result && (
          <>
            {!isSolved && getsThePhrase(failedRuns) && <MissPhrase />}
            <span>{summarize(result)}</span>{' '}
            <span className="problem__next-step">{nextStep(result)}</span>
          </>
        )}
      </p>
      {!isRunning && result && (
        <>
          <StoppedEarly outcome={result.outcome} />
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
            lessonIds={inReadersLanguage(
              lessonsBehind(problem, lessonsIn('javascript')),
              language,
            ).map(({ id }) => id)}
            store={store}
          />
          <SaveInvitation store={store} currentId={`problem:${problem.id}`} />
        </NextStep>
      )}
      <div className="problem__extras">
        <VisibleTests code={problem.visibleTest} />
        <Solution problem={problem} isSolved={everSolved} store={store} />
      </div>
    </Workspace>
  );
}

function VisibleTests({ code }: { code: string }) {
  return (
    <details>
      <summary>Read the visible tests</summary>
      <CodeViewer label="Visible tests" lines={colorCode(code.trimEnd(), 'typescript')} />
    </details>
  );
}

function LessonsBefore({ problem, language }: { problem: Problem; language: LanguageId }) {
  const lessons = inReadersLanguage(lessonsBefore(problem, lessonsIn('javascript')), language);
  if (lessons.length === 0) return null;
  return (
    <p>
      New to this? Read <LessonNames lessons={lessons} />.
    </p>
  );
}
