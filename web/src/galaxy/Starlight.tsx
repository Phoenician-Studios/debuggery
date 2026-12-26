import { difficultyColors, type Difficulty } from '../difficulty/difficulty.ts';
import './starlight.css';

interface StarlightProps {
  difficulty: Difficulty;
  /** It rises as the camera reaches a star, and fades once the star's Level is open. */
  phase: 'rising' | 'fading';
  /** Called when it has fully risen or faded. */
  onDone?: () => void;
}

/** The light between the map and a Level, so a flight ends without a cut. */
export function Starlight({ difficulty, phase, onDone }: StarlightProps) {
  return (
    <div
      className={`starlight starlight--${phase}`}
      style={{ '--star': difficultyColors[difficulty] }}
      aria-hidden="true"
      onAnimationEnd={onDone}
    />
  );
}
