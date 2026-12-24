import type { WeakSpotWording } from './lab.ts';
import { nothing, type Guess } from './session.ts';
import '../../fields/fields.css';

interface GuessPickerProps {
  weakSpots: readonly WeakSpotWording[];
  guess: Guess | null;
  onGuess: (guess: Guess) => void;
}

export function GuessPicker({ weakSpots, guess, onGuess }: GuessPickerProps) {
  return (
    <fieldset className="decision guess">
      <legend>What will break first?</legend>
      <p>A guess, if you like. It isn’t scored.</p>
      <div className="guess__choices">
        {[...weakSpots, { id: nothing, name: 'Nothing' }].map(({ id, name }) => (
          <label key={id} className="choice">
            <input type="radio" name="guess" checked={guess === id} onChange={() => onGuess(id)} />
            <span>{name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
