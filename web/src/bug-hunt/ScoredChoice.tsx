import { useId } from 'react';
import { scoringRules } from './scoring.ts';

interface ScoredChoiceProps {
  isScored: boolean;
  /** Once the player has made a move, the round is one or the other. */
  isSettled: boolean;
  onChange: (isScored: boolean) => void;
}

/** Radio buttons to practice a Level or play it for a score. */
export function ScoredChoice({ isScored, isSettled, onChange }: ScoredChoiceProps) {
  const id = useId();
  return (
    <fieldset
      className="scored-choice"
      disabled={isSettled}
      aria-describedby={isScored ? `${id}-about` : undefined}
    >
      <legend className="visually-hidden">How to play</legend>
      <div className="scored-choice__options">
        {[false, true].map((choice) => (
          <label key={String(choice)}>
            <input
              type="radio"
              className="visually-hidden"
              name={id}
              checked={choice === isScored}
              onChange={() => onChange(choice)}
            />
            {choice ? 'For a score' : 'Practice'}
          </label>
        ))}
      </div>
      {isScored && (
        <p id={`${id}-about`}>
          You start with {scoringRules.startingScore} points. Inspecting a value or guessing wrong
          costs some.
        </p>
      )}
    </fieldset>
  );
}
