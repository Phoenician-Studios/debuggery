import type { ReactNode } from 'react';
import { designSteps } from '../../system-design/designSteps.ts';
import './steps.css';

interface StepProps {
  /** Counts from 1. */
  number: 1 | 2 | 3 | 4 | 5;
  children: ReactNode;
}

/** One of the five design steps, as the Lesson and the track name them. */
function StepName({ number }: { number: StepProps['number'] }) {
  const step = designSteps[number - 1];
  return (
    <h2>
      {number}. {step?.name}: <span className="step__action">{step?.action}</span>
    </h2>
  );
}

/** A step to read. It folds away, so nobody has to scroll past what they've read. */
export function FoldingStep({ number, isOpen, children }: StepProps & { isOpen: boolean }) {
  return (
    <details className="step prose" open={isOpen}>
      <summary>
        <StepName number={number} />
      </summary>
      {children}
    </details>
  );
}

/** A step the player keeps coming back to. */
export function Step({ number, children }: StepProps) {
  return (
    <div className="step">
      <StepName number={number} />
      {children}
    </div>
  );
}
