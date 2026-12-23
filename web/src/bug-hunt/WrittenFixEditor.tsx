import { useRef, useState } from 'react';
import { CodeEditor } from '../editor/CodeEditor.tsx';
import type { LevelProject } from '../levels/recording.ts';
import '../practice/practice.css';
import { TestResults } from '../problems/TestResults.tsx';
import { allPassed, type RunResult } from '../runner/project.ts';
import { ConsoleOutput, StoppedEarly, summarize } from '../runner/RunReport.tsx';
import { useProjectRunner, type StartRun } from '../runner/useProjectRunner.ts';
import {
  hiddenTestsFor,
  judgeWrittenFix,
  visibleTestsFor,
  type WrittenFixVerdict,
} from './writtenFix.ts';

interface WrittenFixEditorProps {
  project: LevelProject;
  /** The faulty file, which is the one the player edits. */
  file: string;
  /** The faulty line, 1-based, tinted when the editor opens. */
  faultLine: number;
  onTested: (code: string, verdict: WrittenFixVerdict) => void;
  startRun?: StartRun | undefined;
}

interface TestRun {
  visible: RunResult;
  hidden: RunResult | null;
}

/** The faulty file in an editor, and a button that runs the Visible tests, then the Hidden ones. */
export default function WrittenFixEditor({
  project,
  file,
  faultLine,
  onTested,
  startRun,
}: WrittenFixEditorProps) {
  const original = project.files[file] ?? '';
  const [code, setCode] = useState(original);
  /** What "Start over" threw away, until the player types again. */
  const [discarded, setDiscarded] = useState<string | null>(null);
  /** Bumped to hand the editor a fresh copy of the code. */
  const [editorKey, setEditorKey] = useState(0);
  const [testRun, setTestRun] = useState<TestRun | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const { run, clear } = useProjectRunner(startRun);
  /** Counts runs, so one that was overtaken or thrown away doesn't report. */
  const latestRun = useRef(0);

  function edit(newCode: string) {
    setCode(newCode);
    setDiscarded(null);
  }

  /** A run of the code being replaced would report on code that's gone, so it's stopped. */
  function replaceCode(newCode: string) {
    latestRun.current++;
    clear();
    setIsTesting(false);
    setTestRun(null);
    setCode(newCode);
    setEditorKey((key) => key + 1);
  }

  function startOver() {
    setDiscarded(code);
    replaceCode(original);
  }

  function undoStartOver() {
    if (discarded === null) return;
    replaceCode(discarded);
    setDiscarded(null);
  }

  async function runTests() {
    const thisRun = ++latestRun.current;
    const isStale = () => thisRun !== latestRun.current;
    const tested = code;
    const fix = { project, file, code: tested };
    setIsTesting(true);
    const visible = await run(visibleTestsFor(fix));
    if (isStale()) return;
    const hidden = allPassed(visible) ? await run(hiddenTestsFor(fix)) : null;
    if (isStale()) return;
    setTestRun({ visible, hidden });
    setIsTesting(false);
    onTested(tested, judgeWrittenFix(visible, hidden));
  }

  return (
    <div className="written-fix">
      <p className="hint">
        Change the code so the tests pass. The Visible tests run first, then Hidden tests check
        cases they don’t. Running costs nothing until the Visible tests pass and a Hidden one fails.
      </p>
      <CodeEditor
        key={editorKey}
        label={`Your fix for ${file}`}
        fileName={file}
        initialCode={code}
        onChange={edit}
        onRun={() => void runTests()}
        // Only on the code as it came. In the player's own version the line may have moved.
        markedLine={code === original ? faultLine : undefined}
      />
      <div className="problem__actions">
        <button type="button" className="button" onClick={() => void runTests()}>
          Run the tests
        </button>
        {discarded === null ? (
          <button
            type="button"
            className="button button--quiet"
            onClick={startOver}
            disabled={code === original}
          >
            Start over
          </button>
        ) : (
          <button type="button" className="button button--quiet" onClick={undoStartOver}>
            Undo start over
          </button>
        )}
      </div>
      <p role="status" className="problem__status">
        {isTesting ? 'Running…' : testRun && describeTestRun(testRun)}
      </p>
      {!isTesting && testRun && <TestRunReport testRun={testRun} />}
    </div>
  );
}

function describeTestRun({ visible, hidden }: TestRun): string {
  if (!hidden) return `Visible tests: ${summarize(visible)}`;
  if (allPassed(hidden)) return 'Every test passes.';
  return `The Visible tests pass. Hidden tests: ${summarize(hidden)}`;
}

function TestRunReport({ testRun: { visible, hidden } }: { testRun: TestRun }) {
  const shown = hidden ?? visible;
  return (
    <>
      <StoppedEarly outcome={shown.outcome} />
      <h3 className="written-fix__results">{hidden ? 'Hidden tests' : 'Visible tests'}</h3>
      <TestResults tests={hidden ? namesOnly(hidden) : visible.tests} hints={{}} />
      <ConsoleOutput logs={shown.logs} />
    </>
  );
}

/** A Hidden test's name says what it checks. Its assertion would give the answer away. */
function namesOnly({ tests }: RunResult) {
  return tests.map(({ name, passed }) => ({ name, passed }));
}
