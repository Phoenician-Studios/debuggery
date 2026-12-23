import { useEffect, useRef, useState } from 'react';
import { CodeFile } from '../bug-hunt/CodeFile.tsx';
import type { LineRef } from '../bug-hunt/round.ts';
import { ColoredText } from '../code/ColoredText.tsx';
import { StarGlyph } from '../galaxy/StarGlyph.tsx';
import { sampleBug } from './sampleBug.ts';

interface TryABugProps {
  /** A real Level to go on to. */
  nextHref: string;
}

const { file, fault, innocent, tenthStamp } = sampleBug;

/** A bug small enough to solve on the home page. It works like a Level, without the score. */
export function TryABug({ nextHref }: TryABugProps) {
  const [wrongLines, setWrongLines] = useState<readonly LineRef[]>([]);
  const [isFound, setIsFound] = useState(false);
  const [isProbeOpen, setIsProbeOpen] = useState(false);
  const foundRef = useRef<HTMLParagraphElement>(null);
  const latestWrong = wrongLines.at(-1);

  useEffect(() => {
    // The line that was just clicked is no longer a button, so focus moves to the answer.
    if (isFound) foundRef.current?.focus({ preventScroll: true });
  }, [isFound]);

  function accuse(line: LineRef) {
    if (line.line === fault.line) setIsFound(true);
    else setWrongLines([...wrongLines, line]);
  }

  return (
    <section className="try" aria-labelledby="try-heading">
      <h2 id="try-heading">Can you find this one?</h2>
      <blockquote>{sampleBug.report}</blockquote>
      <CodeFile
        file={file}
        probes={[]}
        round={{ stage: isFound ? 'solved' : 'find-the-line', openedProbeIds: [], wrongLines }}
        fault={fault}
        onMove={(move) => move.type === 'accuse-line' && accuse(move.line)}
      />
      {isFound ? (
        <div className="try__answer">
          <p ref={foundRef} className="try__found" tabIndex={-1}>
            <StarGlyph difficulty="easy" isLit isPerfect /> You found it.
          </p>
          <p>Ten isn’t more than ten, so the tenth stamp never counts. This fixes it:</p>
          <code className="try__fix">
            {sampleBug.fixes
              .filter(({ failure }) => failure === null)
              .map(({ line }, index) => (
                <ColoredText key={index} line={line} />
              ))}
          </code>
          <a className="button" href={nextHref}>
            Now try a real one →
          </a>
        </div>
      ) : (
        <>
          <p role="status" className="try__reply">
            {latestWrong ? innocent[latestWrong.line] : 'Click the line that’s wrong.'}
          </p>
          {isProbeOpen ? (
            <p className="probe probe--open">
              <span className="probe__label">🔍 On the tenth coffee</span>
              <code>
                stamps = {tenthStamp.stamps}, isFree = {String(tenthStamp.isFree)}
              </code>
            </p>
          ) : (
            <button
              type="button"
              className="probe probe--closed"
              onClick={() => setIsProbeOpen(true)}
            >
              🔍 See what happened on the tenth coffee
            </button>
          )}
        </>
      )}
    </section>
  );
}
