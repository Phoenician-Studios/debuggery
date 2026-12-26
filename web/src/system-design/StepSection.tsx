import { useEffect, useRef, type ReactNode } from 'react';
import { useControlStyle } from '../useIsTakenOver.ts';
import { designSteps } from './designSteps.ts';
import './stepSection.css';

/** Counts from 1. */
export type StepNumber = 1 | 2 | 3 | 4 | 5;

interface StepProps {
  number: StepNumber;
  children: ReactNode;
}

interface StepNameProps {
  number: StepNumber;
  note?: string;
  isDone?: boolean;
}

/** One of the five design steps, as the Lesson and the track name them. */
function StepName({ number, note, isDone = false }: StepNameProps) {
  const step = designSteps[number - 1];
  return (
    <h2 className="step__heading">
      <span className="step__number">
        {isDone && (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        )}
        <span className={isDone ? 'visually-hidden' : undefined}>{number}</span>
        <span className="visually-hidden">.</span>
      </span>{' '}
      <span className="step__name">
        {step?.name}
        <span className="visually-hidden">:</span>{' '}
        <span className="step__action">
          {step?.action}
          {note && ` · ${note}`}
        </span>
      </span>
    </h2>
  );
}

const summaryId = (number: StepNumber) => `step-${number}`;

/** Moves to a step's name, so the keyboard and screen readers carry on from there. */
export function goToStep(number: StepNumber): void {
  const summary = document.getElementById(summaryId(number));
  summary?.focus({ preventScroll: true });
  summary?.scrollIntoView();
}

interface FoldingStepProps extends StepProps {
  isOpen: boolean;
  onToggle: (isOpen: boolean) => void;
  /** Something short beside the name, such as how long the step takes. */
  note?: string;
  /** Shows a check mark in place of the number. The note says in words what is done. */
  isDone?: boolean;
  /** Folds this step and goes to the one after it. Without it there's no way on yet. */
  onNext?: () => void;
}

/** A step to read. It folds away, so nobody has to scroll past what they've read. */
export function FoldingStep(props: FoldingStepProps) {
  const { number, note, isDone = false, isOpen, onToggle, onNext, children } = props;
  const controlStyle = useControlStyle();
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const { open = isOpen } = detailsRef.current ?? {};
    if (open !== isOpen) onToggle(open);
    // Only what somebody opened or folded before the app arrived. After that, onToggle hears it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <details
      ref={detailsRef}
      className="step prose"
      open={isOpen}
      onToggle={(event) => {
        // The hints inside a step fold too, and their events come through here.
        if (event.target === event.currentTarget) onToggle(event.currentTarget.open);
      }}
    >
      <summary id={summaryId(number)}>
        <StepName number={number} isDone={isDone} {...(note && { note })} />
      </summary>
      {children}
      {onNext && (
        <button
          type="button"
          className="button button--quiet"
          style={controlStyle}
          onClick={onNext}
        >
          Next: {designSteps[number]?.name}
        </button>
      )}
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
