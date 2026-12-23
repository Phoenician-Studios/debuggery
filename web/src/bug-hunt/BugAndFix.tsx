import type { Recording } from '../levels/recording.ts';
import { faultLine } from './faultLine.ts';

/** The line with the bug, and the fix that worked, one above the other. */
export function BugAndFix({ level }: { level: Recording }) {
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
            <code>{faultLine(level)}</code>
          </pre>
        </dd>
      </div>
      {fix && (
        <div className="bug-and-fix__part" data-kind="fix">
          <dt>The fix</dt>
          <dd>
            <p>{fix.summary}</p>
            <pre>
              <code>{fix.snippet}</code>
            </pre>
          </dd>
        </div>
      )}
    </dl>
  );
}
