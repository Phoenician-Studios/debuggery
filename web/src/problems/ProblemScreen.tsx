import { Workspace } from '../workspace/Workspace.tsx';
import { useState } from 'react';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { conceptName, relatedBy } from '../concepts/concepts.ts';
import { countSolve, countStart } from '../play-counts/countPlay.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { CodeEditor } from '../editor/CodeEditor.tsx';
import { colorCode } from '../editor/colorCode.ts';
import { lessonsIn } from '../lessons/catalog.ts';
import { getsThePhrase } from '../miss/miss.ts';
import { MissPhrase } from '../miss/MissPhrase.tsx';
import { lessonHref, problemHref, problemsHref } from '../practice/practiceRoute.ts';
import { PatternNote } from '../patterns/PatternNote.tsx';
import { Prose } from '../practice/Prose.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { allPassed } from '../runner/project.ts';
import { ConsoleOutput, StoppedEarly, summarize } from '../runner/RunReport.tsx';
import { useProjectRunner, type StartRun } from '../runner/useProjectRunner.ts';
import { TypeErrors } from '../typecheck/TypeErrors.tsx';
import { useTypeErrors, type StartTypeChecker } from '../typecheck/useTypeErrors.ts';
import { problems } from './catalog.ts';
import { Hints } from './Hints.tsx';
import { loadDraft, loadSolved, saveDraft, saveSolved } from './notebook.ts';
import { nextStep } from './nextStep.ts';
import { projectFor, solutionPath, type Problem } from './problem.ts';
import { Solution } from './Solution.tsx';
import { TestResults } from './TestResults.tsx';
import { whereToGo } from './whereToGo.ts';

export interface ProblemScreenProps {
  problem: Problem;
  store: KeyValueStore;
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
  const headingRef = usePageHeading();
  const [code, setCode] = useState(() => loadDraft(store, problem.id) ?? problem.starter);
  /** Counts the times the player started over, to give the editor a fresh copy. */
  const [restarts, setRestarts] = useState(0);
  const [failedRuns, setFailedRuns] = useState(0);
  const { result, isRunning, run, clear } = useProjectRunner(startRun);
  const types = useTypeErrors(code, startTypeChecker);
  const isSolved = result !== null && !isRunning && allPassed(result);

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
          <a className="back-link" href={problemsHref}>
            ← All problems
          </a>
          <h1 ref={headingRef} tabIndex={-1}>
            {problem.title}
          </h1>
          <p className="practice-card__meta">
            <DifficultyLabel difficulty={problem.difficulty} /> ·{' '}
            {problem.concepts.map(conceptName).join(', ')}
          </p>
          <Prose markdown={problem.brief} />
          <RelatedLessons problem={problem} />
          <Hints hints={problem.hints} />
        </>
      }
    >
      <p className="problem__prompt">
        <strong>Write your code here, then run the tests.</strong> Nothing is scored, so run them as
        often as you like.
      </p>
      <CodeEditor
        key={restarts}
        label="Your code"
        fileName={solutionPath}
        initialCode={code}
        onChange={(newCode) => {
          edit(newCode);
          countStart(store, problem.id);
        }}
        onRun={() => void runTests()}
        marks={types.status === 'checked' && types.code === code ? types.errors : undefined}
      />
      <TypeErrors report={types} />
      <div className="problem__actions">
        <button type="button" className="button" onClick={() => void runTests()}>
          Run the tests
        </button>
        <button
          type="button"
          className="button button--quiet"
          onClick={startOver}
          disabled={code === problem.starter}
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
          <TestResults tests={result.tests} hints={problem.testHints} />
          <ConsoleOutput logs={result.logs} />
        </>
      )}
      {isSolved && problem.pattern && <PatternNote label="Pattern" pattern={problem.pattern} />}
      {isSolved && <NextProblem currentId={problem.id} solved={loadSolved(store)} />}
      <div className="problem__extras">
        <VisibleTests code={problem.visibleTest} />
        <Solution problem={problem} showsPattern={!isSolved} />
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

function RelatedLessons({ problem }: { problem: Problem }) {
  const related = relatedBy(problem.concepts, lessonsIn('javascript'));
  if (related.length === 0) return null;
  return (
    <p>
      New to this? Read{' '}
      {related.map(({ id, title }, index) => (
        <span key={id}>
          {index > 0 && ' or '}
          <a href={lessonHref(id)}>{title}</a>
        </span>
      ))}
      .
    </p>
  );
}

function NextProblem({ currentId, solved }: { currentId: string; solved: readonly string[] }) {
  const next = whereToGo(problems, [...solved, currentId], currentId);
  if (!next) return <p>That was the last one. You’ve solved every problem.</p>;
  return (
    <a className="button" href={problemHref(next.id)}>
      Next: {next.title} →
    </a>
  );
}
