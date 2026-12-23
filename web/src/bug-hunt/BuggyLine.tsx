import type { Recording } from '../levels/recording.ts';
import { CodeSnippet } from './CodeSnippet.tsx';
import { coloredFaultLine, faultLine } from './faultLine.ts';

/** The line with the bug and where it is, for a list that may also show the fix. */
export function BuggyLine({ level }: { level: Recording }) {
  const colored = coloredFaultLine(level);
  return (
    <div className="bug-and-fix__part" data-kind="bug">
      <dt>
        The bug, on line {level.fault.line}
        {level.files.length > 1 && ` of ${level.fault.file.split('/').at(-1)}`}
      </dt>
      <dd>
        <pre>
          <CodeSnippet code={faultLine(level)} colored={colored && [colored]} />
        </pre>
      </dd>
    </div>
  );
}
