import { difficultyColors, type Difficulty } from '../difficulty/difficulty.ts';

interface SignalGlyphProps {
  difficulty: Difficulty;
  isResolved: boolean;
}

/** An Incident's mark: a signal going out, or a quiet point once it's resolved. */
export function SignalGlyph({ difficulty, isResolved }: SignalGlyphProps) {
  return (
    <svg
      className="signal-glyph"
      viewBox="-12 -12 24 24"
      style={{ color: difficultyColors[difficulty] }}
      aria-hidden="true"
    >
      {isResolved ? (
        <path d="M-4 0.5 -1 3.5 4.5 -3" />
      ) : (
        <>
          <circle r="2.4" className="signal-glyph__source" />
          <path d="M-4 -4.2A5.8 5.8 0 0 0 -4 4.2M4 -4.2A5.8 5.8 0 0 1 4 4.2" />
          <path d="M-7 -7.2A10 10 0 0 0 -7 7.2M7 -7.2A10 10 0 0 1 7 7.2" />
        </>
      )}
    </svg>
  );
}
