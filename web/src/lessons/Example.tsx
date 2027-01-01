import { use, useState } from 'react';
import { SignInButton } from '../account/SignInButton.tsx';
import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeWithNote } from '../editor/CodeWithNote.tsx';
import { EditorWhenLoaded } from '../editor/EditorWhenLoaded.tsx';
import type { ClosedReason } from '../play-access/playAccess.ts';
import { PlayAccessContext } from '../play-access/playAccessContext.ts';
import { StoppedEarly } from '../runner/RunReport.tsx';
import { useProjectRunner, type StartRun } from '../runner/useProjectRunner.ts';
import { useControlStyle } from '../useIsTakenOver.ts';
import { Output } from '../code/Output.tsx';

const examplePath = 'example.ts';

const closedNotes: Record<ClosedReason, string> = {
  'sign-in': 'With an account, you can change this code and run it.',
  blocked: 'You can’t run code while your account is blocked.',
};

interface ExampleProps {
  /** Names the example for screen readers, such as "Example 2". */
  label: string;
  code: string;
  colored: readonly ColoredLine[];
  output: string;
  startRun?: StartRun | undefined;
}

/** Code from a lesson, with what it prints. With an account, it can be changed and run again. */
export function Example(props: ExampleProps) {
  const access = use(PlayAccessContext);
  return access === 'open' ? (
    <ExampleToRun {...props} />
  ) : (
    <ExampleToRead {...props} reason={access} />
  );
}

interface ExampleToReadProps extends ExampleProps {
  reason: ClosedReason;
}

/** The same example in the same room, for somebody who can't run it. */
function ExampleToRead({ label, colored, output, reason }: ExampleToReadProps) {
  return (
    <section className="example" aria-label={label}>
      <div className="editor-place">
        <CodeWithNote label={`${label}, code`} fileName={examplePath} lines={colored}>
          <p className="editor__note">{closedNotes[reason]}</p>
        </CodeWithNote>
      </div>
      {reason === 'sign-in' && (
        <SignInButton className="button button--quiet">Sign in to run it</SignInButton>
      )}
      <div className="console">
        <p className="console__label">Prints</p>
        <Output text={output} />
      </div>
    </section>
  );
}

function ExampleToRun({ label, code: originalCode, colored, output, startRun }: ExampleProps) {
  const controlStyle = useControlStyle();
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
        style={controlStyle}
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
