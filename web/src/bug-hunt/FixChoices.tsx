import { useEffect, useRef } from 'react';
import type { FixOption } from '../levels/recording.ts';
import { scoringRules } from './scoring.ts';
import { CodeText } from './CodeText.tsx';

interface FixChoicesProps {
  fixes: readonly FixOption[];
  rejectedFixIds: readonly string[];
  onChoose: (fixId: string) => void;
}

export function FixChoices({ fixes, rejectedFixIds, onChoose }: FixChoicesProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // These appear above the code, which may be scrolled out of view on a long file.
    headingRef.current?.focus();
  }, []);

  return (
    <section className="fix-choices" aria-labelledby="fix-choices-heading">
      <h2 id="fix-choices-heading" ref={headingRef} tabIndex={-1}>
        How would you fix it?
      </h2>
      <p className="hint">
        We ran each of these against hidden tests, and only one passes. A wrong pick costs{' '}
        {scoringRules.perWrongFix} points.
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
                  <code>
                    {fix.snippet.split('\n').map((line, index) => (
                      <CodeText key={index} text={line} colored={fix.colored?.[index]} />
                    ))}
                  </code>
                </pre>
                {isRejected && <span className="fix-choice__verdict">Still fails the tests</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
