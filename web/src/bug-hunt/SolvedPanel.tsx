import { useState } from 'react';
import type { Recording } from '../levels/recording.ts';
import { buildShareText } from './shareText.ts';
import type { RoundMove } from './round.ts';

interface SolvedPanelProps {
  level: Recording;
  score: number;
  moves: readonly RoundMove[];
}

type CopyStatus = 'idle' | 'copied' | 'failed';

export function SolvedPanel({ level, score, moves }: SolvedPanelProps) {
  const shareText = buildShareText({ levelTitle: level.title, score, moves });
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');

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
      <h2 id="solved-heading">Solved, {score}/100</h2>
      <h3>What went wrong</h3>
      <p>{level.explanation}</p>
      <h3>The habit to keep</h3>
      <p>{level.bestPractice}</p>

      <div className="share-card">
        <pre className="share-card__text" aria-label="Your result">
          {shareText}
        </pre>
        <button type="button" onClick={() => void copyShareText()}>
          Copy result
        </button>
        <span role="status" className="share-card__status">
          {copyStatus === 'copied' && 'Copied. It shows your path, not the answer.'}
          {copyStatus === 'failed' && "Couldn't reach the clipboard. Select the text instead."}
        </span>
      </div>
    </section>
  );
}
