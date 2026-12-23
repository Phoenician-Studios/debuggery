import { lazy, Suspense } from 'react';
import type { Recording } from '../levels/recording.ts';
import { changedLines, withoutSharedIndent } from './changedLines.ts';
import { CodeSnippet } from './CodeSnippet.tsx';
import { FallbackBoundary } from './FallbackBoundary.tsx';
import { coloredFaultLine, faultLine } from './faultLine.ts';

const ColoredSnippet = lazy(() => import('./ColoredSnippet.tsx'));

interface BugAndFixProps {
  level: Recording;
  /** The faulty file as the player rewrote it, when they wrote the fix themselves. */
  writtenFix?: string | null | undefined;
}

/** The line with the bug, and the fix that worked, one above the other. */
export function BugAndFix({ level, writtenFix }: BugAndFixProps) {
  const coloredFault = coloredFaultLine(level);
  const fix = level.fixes.find(({ correct }) => correct);
  const original = level.project?.files[level.fault.file];
  const yours = writtenFix && original !== undefined ? changedLines(original, writtenFix) : null;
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
      {yours && (
        <div className="bug-and-fix__part" data-kind="fix">
          <dt>
            Your fix
            {yours.lines.length > 0
              ? `, from line ${yours.firstLine}`
              : `: lines removed at line ${yours.firstLine}`}
          </dt>
          {yours.lines.length > 0 && (
            <dd>
              <pre>
                <YourCode code={withoutSharedIndent(yours.lines).join('\n')} />
              </pre>
            </dd>
          )}
        </div>
      )}
      {fix && (
        <div className="bug-and-fix__part" data-kind="fix">
          <dt>{yours ? 'Our fix' : 'The fix'}</dt>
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

/** Plain until the colors arrive, and plain for good if they can't be downloaded. */
function YourCode({ code }: { code: string }) {
  const plain = <CodeSnippet code={code} />;
  return (
    <FallbackBoundary fallback={plain}>
      <Suspense fallback={plain}>
        <ColoredSnippet code={code} />
      </Suspense>
    </FallbackBoundary>
  );
}
