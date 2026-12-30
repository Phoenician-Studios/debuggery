import type { FixOption } from '../levels/recording.ts';
import { scoringRules } from './scoring.ts';
import { CodeSnippet } from '../code/CodeSnippet.tsx';

interface FixChoicesProps {
  fixes: readonly FixOption[];
  rejectedFixIds: readonly string[];
  isScored: boolean;
  onChoose: (fixId: string) => void;
}

/** The Fix options CI tried, one of which passes. */
export function FixChoices({ fixes, rejectedFixIds, isScored, onChoose }: FixChoicesProps) {
  return (
    <>
      <p className="hint">
        We ran each of these against hidden tests, and only one passes.
        {isScored && ` A wrong pick costs ${scoringRules.perWrongFix} points.`}
      </p>
      <ul className="fix-choices__list">
        {fixes.map((fix) => {
          const isRejected = rejectedFixIds.includes(fix.id);
          return (
            <li key={fix.id}>
              <button
                type="button"
                className="fix-choice"
                disabled={isRejected}
                onClick={() => onChoose(fix.id)}
              >
                <span className="fix-choice__summary">{fix.summary}</span>
                <pre className="fix-choice__snippet">
                  <CodeSnippet code={fix.snippet} colored={fix.colored} />
                </pre>
                {isRejected && <span className="fix-choice__verdict">Still fails the tests</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
