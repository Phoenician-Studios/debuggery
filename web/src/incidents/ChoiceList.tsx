import { useEffect, useRef, type ReactNode } from 'react';
import { CodeSnippet } from '../bug-hunt/CodeSnippet.tsx';
import type { ColoredLine } from '../code/coloredLine.ts';

export interface Choice {
  id: string;
  summary: string;
  snippet?: string;
  colored?: readonly ColoredLine[] | undefined;
}

interface ChoiceListProps {
  question: string;
  children: ReactNode;
  choices: readonly Choice[];
  /** What was wrong with the choices already tried, by id. They can't be picked again. */
  ruledOut?: Readonly<Record<string, string>>;
  onChoose: (id: string) => void;
  /** Whether the player just got to it, and didn't get here on an earlier visit. */
  isNew: boolean;
}

/** A question with a few answers to pick from. A new one takes focus, since it replaces the last step. */
export function ChoiceList({
  question,
  children,
  choices,
  ruledOut = {},
  onChoose,
  isNew,
}: ChoiceListProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isNew) headingRef.current?.focus();
  }, [isNew]);

  return (
    <section className="fix-choices" aria-labelledby="question-heading">
      <h2 id="question-heading" ref={headingRef} tabIndex={-1}>
        {question}
      </h2>
      <p className="hint">{children}</p>
      <ul className="fix-choices__list">
        {choices.map(({ id, summary, snippet, colored }) => (
          <li key={id}>
            <button
              type="button"
              className="fix-choice"
              disabled={ruledOut[id] !== undefined}
              onClick={() => onChoose(id)}
            >
              <span className="fix-choice__summary">{summary}</span>
              {snippet && (
                <pre className="fix-choice__snippet">
                  <CodeSnippet code={snippet} colored={colored} />
                </pre>
              )}
              {ruledOut[id] && <span className="choice__why-not">{ruledOut[id]}</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
