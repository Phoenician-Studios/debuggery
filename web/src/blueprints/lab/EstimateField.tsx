import { useId, type ReactNode } from 'react';
import { highestEstimate } from './estimates.ts';
import './estimate.css';

interface EstimateSheetProps {
  onCheck: () => void;
  /** The sums. They only show once the player has tried. */
  answer: ReactNode;
  children: ReactNode;
}

/** The numbers a player works out before the first run. */
export function EstimateSheet({ onCheck, answer, children }: EstimateSheetProps) {
  return (
    <form
      className="estimate"
      onSubmit={(event) => {
        event.preventDefault();
        onCheck();
      }}
    >
      <h3>Your estimate</h3>
      <p>
        This is a <strong>back-of-the-envelope estimate</strong>: round numbers that are close
        enough to choose a design. It isn’t scored, and you can skip it.
      </p>
      {children}
      <button type="submit" className="button button--quiet">
        Check my estimate
      </button>
      <div aria-live="polite">{answer && <dl className="estimate__answer">{answer}</dl>}</div>
    </form>
  );
}

interface EstimateFieldProps {
  label: string;
  /** How to think about it, without any numbers. */
  hint: string;
  value: string;
  onChange: (value: string) => void;
}

export function EstimateField({ label, hint, value, onChange }: EstimateFieldProps) {
  const id = useId();
  return (
    <div className="estimate__field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        required
        min={1}
        max={highestEstimate}
        step={1}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <details>
        <summary>How do I work this out?</summary>
        <p>{hint}</p>
      </details>
    </div>
  );
}
