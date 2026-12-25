import { useState } from 'react';
import type { ColoredLine } from '../code/coloredLine.ts';
import { EditorWhenLoaded } from '../editor/EditorWhenLoaded.tsx';
import { StoppedEarly } from '../runner/RunReport.tsx';
import { useProjectRunner, type StartRun } from '../runner/useProjectRunner.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { Output } from '../code/Output.tsx';

const examplePath = 'example.ts';

interface ExampleProps {
  /** Names the example for screen readers, such as "Example 2". */
  label: string;
  code: string;
  colored: readonly ColoredLine[];
  output: string;
  startRun?: StartRun | undefined;
}

/** Code from a lesson, with what it prints. The player can change it and run it again. */
export function Example({ label, code: originalCode, colored, output, startRun }: ExampleProps) {
  const isTakenOver = useIsTakenOver();
  const [code, setCode] = useState(originalCode);
  const { result, isRunning, run } = useProjectRunner(startRun);
  const runExample = () => void run({ files: { [examplePath]: code }, entries: [examplePath] });

  return (
    <section className="example" aria-label={label}>
      <EditorWhenLoaded
        label={`${label}, code`}
        fileName={examplePath}
        initialCode={code}
        colored={colored}
        onChange={setCode}
        onRun={runExample}
      />
      <button
        type="button"
        className="button button--quiet"
        // Does nothing until the app is running, so it only keeps its place until then.
        style={isTakenOver ? undefined : { visibility: 'hidden' }}
        onClick={runExample}
      >
        Run it
      </button>
      <div className="console" role="status">
        <p className="console__label">{result ? 'Your run prints' : 'Prints'}</p>
        {isRunning ? (
          <p>Running…</p>
        ) : (
          <>
            <Output text={result ? result.logs.join('\n') : output} />
            {result && <StoppedEarly outcome={result.outcome} />}
          </>
        )}
      </div>
    </section>
  );
}
