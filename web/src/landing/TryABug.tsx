import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CodeFile } from '../line-hunt/CodeFile.tsx';
import { ConfirmLine } from '../line-hunt/ConfirmLine.tsx';
import type { LineRef } from '../line-hunt/line.ts';
import { findLevel, firstLevelId } from '../catalog/levels.ts';
import { continueHref, levelHref } from '../addresses/hrefs.ts';
import { useLineSelection } from '../line-hunt/useLineSelection.ts';
import { ColoredText } from '../code/ColoredText.tsx';
import { StarGlyph } from '../galaxy/StarGlyph.tsx';
import { sampleBug } from './sampleBug.ts';
import type { Visitor } from './visitor.ts';

const firstLevelMinutes = findLevel(firstLevelId)?.minutes;
const { file, fault, innocent, tenthStamp } = sampleBug;

/** A bug small enough to solve on the home page. It works like a Level, without the score. */
export function TryABug({ visitor }: { visitor: Visitor }) {
  const [wrongLines, setWrongLines] = useState<readonly LineRef[]>([]);
  const [isFound, setIsFound] = useState(false);
  const selection = useLineSelection();
  const [isProbeOpen, setIsProbeOpen] = useState(false);
  const valueRef = useRef<HTMLDivElement>(null);
  const foundRef = useRef<HTMLParagraphElement>(null);
  const latestWrong = wrongLines.at(-1);

  useEffect(() => {
    // The button that was just clicked is gone, so focus moves to the answer.
    if (isFound) foundRef.current?.focus({ preventScroll: true });
  }, [isFound]);

  function accuse(line: LineRef) {
    if (line.line === fault.line) setIsFound(true);
    else setWrongLines([...wrongLines, line]);
  }

  return (
    <section className="try" aria-labelledby="try-heading">
      <h2 id="try-heading">
        {/* For a newcomer it comes after a button that leads to an easy bug. */}
        {visitor === 'new' ? 'Or try a small one here' : 'Try a small bug here'}
      </h2>
      <blockquote>{sampleBug.report}</blockquote>
      <CodeFile
        file={file}
        round={{ stage: isFound ? 'solved' : 'find-the-line', wrongLines }}
        fault={fault}
        selection={selection}
      />
      {isFound ? (
        <div className="try__answer">
          <p ref={foundRef} className="try__found" tabIndex={-1}>
            <StarGlyph difficulty="easy" isLit isPerfect /> You found it.
          </p>
          <p>Ten isn’t more than ten, so the tenth stamp never counts. This fixes it:</p>
          <code className="try__fix">
            <ColoredText line={sampleBug.fix} />
          </code>
          {visitor === 'new' && (
            <>
              <a className="button" href={levelHref(firstLevelId)}>
                Next: a bug in a real program →
              </a>
              <p className="try__next">It takes about {firstLevelMinutes} minutes.</p>
            </>
          )}
          {visitor === 'returning' && (
            <a className="button" href={continueHref}>
              Continue where you left off →
            </a>
          )}
        </div>
      ) : (
        <>
          <ConfirmLine selection={selection} onConfirm={accuse}>
            Select the line that’s wrong.
          </ConfirmLine>
          <p role="status" className="try__reply">
            {latestWrong && innocent[latestWrong.line]}
          </p>
          {isProbeOpen ? (
            <div
              ref={valueRef}
              className="try__value"
              role="group"
              aria-labelledby="try-value-label"
              aria-describedby="try-value"
              tabIndex={-1}
            >
              <span id="try-value-label">On the tenth coffee</span>
              <code id="try-value">
                stamps = {tenthStamp.stamps}, isFree = {String(tenthStamp.isFree)}
              </code>
            </div>
          ) : (
            <button
              type="button"
              className="button button--quiet try__inspect"
              onClick={() => {
                flushSync(() => setIsProbeOpen(true));
                // The button is gone, so focus goes to the value it opened.
                valueRef.current?.focus({ preventScroll: true });
              }}
            >
              See what happened on the tenth coffee
            </button>
          )}
        </>
      )}
    </section>
  );
}
