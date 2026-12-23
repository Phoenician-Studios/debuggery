import { useState } from 'react';
import { CodeEditor } from '../editor/CodeEditor.tsx';
import { StoppedEarly } from '../runner/RunReport.tsx';
import { useProjectRunner, type StartRun } from '../runner/useProjectRunner.ts';

const examplePath = 'example.ts';

interface ExampleProps {
  /** Names the example for screen readers, such as "Example 2". */
  label: string;
  code: string;
  output: string;
  startRun?: StartRun | undefined;
}

/** Code from a lesson, with what it prints. The player can change it and run it again. */
export function Example({ label, code: originalCode, output, startRun }: ExampleProps) {
  const [code, setCode] = useState(originalCode);
  const { result, isRunning, run } = useProjectRunner(startRun);
  const runExample = () => void run({ files: { [examplePath]: code }, entries: [examplePath] });

  return (
    <section className="example" aria-label={label}>
      <CodeEditor
        label={`${label}, code`}
        fileName={examplePath}
        initialCode={code}
        onChange={setCode}
        onRun={runExample}
      />
      <button type="button" className="button button--quiet" onClick={runExample}>
        Run it
      </button>
      <div className="console" role="status">
        <p className="console__label">{result ? 'Your run prints' : 'Prints'}</p>
        {isRunning ? (
          <p>Running…</p>
        ) : (
          <>
            <pre>{result ? result.logs.join('\n') : output}</pre>
            {result && <StoppedEarly outcome={result.outcome} />}
          </>
        )}
      </div>
    </section>
  );
}
