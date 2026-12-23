import { useMemo, useState, type KeyboardEvent } from 'react';
import { frameOf } from './layout.ts';
import type { Walkthrough } from './scene.ts';
import { StepScene } from './StepScene.tsx';
import './steps.css';

/** Shows a walkthrough one step at a time. It only moves when the reader asks. */
export function StepPlayer({ walkthrough }: { walkthrough: Walkthrough }) {
  const { title, steps } = walkthrough;
  const [index, setIndex] = useState(0);
  const frame = useMemo(() => frameOf(walkthrough), [walkthrough]);
  const last = steps.length - 1;
  const step = steps[index];
  if (!step) return null;

  const goBack = () => setIndex((current) => Math.max(current - 1, 0));
  const goOn = () => setIndex((current) => Math.min(current + 1, last));

  const followArrowKeys = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft') goBack();
    else if (event.key === 'ArrowRight') goOn();
    else return;
    event.preventDefault();
  };

  return (
    <div className="steps" role="group" aria-label={title} onKeyDown={followArrowKeys}>
      <StepScene scene={step.scene} frame={frame} />
      <div className="steps__sentences">
        <p aria-live="polite">{step.says}</p>
        {/* Keeps room for the longest sentence, so the buttons stay where they are. */}
        {steps.map(({ says }) => (
          <p key={says} className="steps__spacer" aria-hidden="true">
            {says}
          </p>
        ))}
      </div>
      <div className="steps__controls">
        {/* Not disabled at the first step, because that would take the focus away. */}
        <button
          type="button"
          className="button button--quiet"
          aria-disabled={index === 0}
          onClick={goBack}
        >
          Back
        </button>
        <span>
          Step {index + 1} of {steps.length}
        </span>
        <button
          type="button"
          className="button"
          onClick={index === last ? () => setIndex(0) : goOn}
        >
          {index === last ? 'Start again' : 'Next'}
        </button>
      </div>
    </div>
  );
}
