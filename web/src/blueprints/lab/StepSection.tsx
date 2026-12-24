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
    <h2 className="step__heading">
      <span className="step__number">
        {number}
        <span className="visually-hidden">.</span>
      </span>{' '}
      <span className="step__name">
        {step?.name}
        <span className="visually-hidden">:</span>{' '}
        <span className="step__action">{step?.action}</span>
      </span>
    </h2>
  );
}

const summaryId = (number: StepProps['number']) => `step-${number}`;

/** Moves to a step's name, so the keyboard and screen readers carry on from there. */
export function goToStep(number: StepProps['number']): void {
  const summary = document.getElementById(summaryId(number));
  summary?.focus({ preventScroll: true });
  summary?.scrollIntoView();
}

interface FoldingStepProps extends StepProps {
  isOpen: boolean;
  onToggle: (isOpen: boolean) => void;
  /** Folds this step and goes to the one after it. */
  onNext: () => void;
}

/** A step to read. It folds away, so nobody has to scroll past what they've read. */
export function FoldingStep({ number, isOpen, onToggle, onNext, children }: FoldingStepProps) {
  return (
    <details
      className="step prose"
      open={isOpen}
      onToggle={(event) => {
        // The hints inside a step fold too, and their events come through here.
        if (event.target === event.currentTarget) onToggle(event.currentTarget.open);
      }}
    >
      <summary id={summaryId(number)}>
        <StepName number={number} />
      </summary>
      {children}
      <button type="button" className="button button--quiet" onClick={onNext}>
        Next: {designSteps[number]?.name}
      </button>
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
