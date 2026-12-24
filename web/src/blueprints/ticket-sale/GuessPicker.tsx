import type { Guess } from './session.ts';
import { weakSpotIds } from './weakSpots.ts';
import { weakSpotWording } from './wording.ts';

interface GuessPickerProps {
  guess: Guess | null;
  onGuess: (guess: Guess) => void;
}

export function GuessPicker({ guess, onGuess }: GuessPickerProps) {
  return (
    <fieldset className="decision guess">
      <legend>What will break first?</legend>
      <p>A guess, if you like. It isn’t scored.</p>
      <div className="guess__choices">
        {[...weakSpotIds, 'nothing' as const].map((id) => (
          <label key={id} className="choice">
            <input type="radio" name="guess" checked={guess === id} onChange={() => onGuess(id)} />
            <span>{id === 'nothing' ? 'Nothing' : weakSpotWording[id].name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
