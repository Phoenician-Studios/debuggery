import type { Recording } from '../levels/recording.ts';
import { CodeSnippet } from './CodeSnippet.tsx';
import { coloredFaultLine, faultLine } from './faultLine.ts';

/** The line with the bug, and the fix that worked, one above the other. */
export function BugAndFix({ level }: { level: Recording }) {
  const coloredFault = coloredFaultLine(level);
  const fix = level.fixes.find(({ correct }) => correct);
  return (
    <dl className="bug-and-fix">
      <div className="bug-and-fix__part" data-kind="bug">
        <dt>
          The bug, on line {level.fault.line}
          {level.files.length > 1 && ` of ${level.fault.file.split('/').at(-1)}`}
        </dt>
        <dd>
          <pre>
            <CodeSnippet code={faultLine(level)} colored={coloredFault && [coloredFault]} />
          </pre>
        </dd>
      </div>
      {fix && (
        <div className="bug-and-fix__part" data-kind="fix">
          <dt>The fix</dt>
          <dd>
            <p>{fix.summary}</p>
            <pre>
              <CodeSnippet code={fix.snippet} colored={fix.colored} />
            </pre>
          </dd>
        </div>
      )}
    </dl>
  );
}
