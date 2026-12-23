import { useEffect, useRef, useState } from 'react';
import type { NextStop } from '../galaxy/nextStop.ts';
import type { Recording } from '../levels/recording.ts';
import { buildShareText } from './shareText.ts';
import type { RoundMove } from './round.ts';
import { galaxyHref, levelHref } from './useHashRoute.ts';

interface SolvedPanelProps {
  level: Recording;
  score: number;
  moves: readonly RoundMove[];
  next: NextStop<Recording> | null;
}

type CopyStatus = 'idle' | 'copied' | 'failed';

export function SolvedPanel({ level, score, moves, next }: SolvedPanelProps) {
  const levelUrl = new URL(levelHref(level.id), window.location.href).href;
  const shareText = buildShareText({ levelTitle: level.title, levelUrl, score, moves });
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // The fix that was just clicked is gone from the page, so hand focus to what replaced it.
    headingRef.current?.focus();
  }, []);

  async function copyShareText() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  }

  return (
    <section className="solved" aria-labelledby="solved-heading">
      <h2 id="solved-heading" ref={headingRef} tabIndex={-1}>
        Solved, {score}/100
      </h2>
      <h3>What went wrong</h3>
      <p>{level.explanation}</p>
      <h3>Next time</h3>
      <p>{level.bestPractice}</p>

      <div className="share-card">
        <pre className="share-card__text" aria-label="Your result">
          {shareText}
        </pre>
        <button type="button" className="button button--quiet" onClick={() => void copyShareText()}>
          Copy result
        </button>
        <span role="status" className="share-card__status">
          {copyStatus === 'copied' && 'Copied. It doesn’t give away the answer.'}
          {copyStatus === 'failed' && 'Couldn’t copy it. Select the text and copy it yourself.'}
        </span>
      </div>
      <NextStopLink next={next} />
    </section>
  );
}

function NextStopLink({ next }: { next: NextStop<Recording> | null }) {
  if (!next) return <p>You’ve lit every star that’s open to you.</p>;
  if (next.kind === 'star') {
    return (
      <a className="button solved__next" href={levelHref(next.level.id)}>
        Next star: {next.level.title} →
      </a>
    );
  }
  return (
    <>
      <p>You’ve lit every star in this galaxy.</p>
      <a className="button solved__next" href={galaxyHref(next.galaxy.id)}>
        Go to {next.galaxy.name} →
      </a>
    </>
  );
}
