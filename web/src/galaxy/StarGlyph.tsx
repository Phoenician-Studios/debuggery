import { difficultyColors, type Difficulty } from '../difficulty/difficulty.ts';

/** Harder stars have more and longer rays, so they still differ without colour. */
const shapes: Record<Difficulty, { rays: number; compassRay: number; otherRay: number }> = {
  easy: { rays: 4, compassRay: 8, otherRay: 8 },
  medium: { rays: 6, compassRay: 9.2, otherRay: 6.8 },
  hard: { rays: 8, compassRay: 10.4, otherRay: 7.4 },
};

interface StarGlyphProps {
  difficulty: Difficulty;
  isLit: boolean;
  isPerfect?: boolean;
}

/**
 * The same star on the map and in the index. Its colour and rays show the difficulty, solved
 * ones are filled in, and a perfect score adds a ring.
 */
export function StarGlyph({ difficulty, isLit, isPerfect = false }: StarGlyphProps) {
  return (
    <svg
      className="star-glyph"
      viewBox="-12 -12 24 24"
      aria-hidden="true"
      data-lit={isLit}
      style={{ color: difficultyColors[difficulty] }}
    >
      <path d={starPath(difficulty)} />
      {isPerfect && <circle className="star-glyph__ring" r="11" />}
    </svg>
  );
}

function starPath(difficulty: Difficulty): string {
  const { rays, compassRay, otherRay } = shapes[difficulty];
  const corners = Array.from({ length: rays * 2 }, (_, index) => {
    const isTip = index % 2 === 0;
    // The compass rays are longest, like the flare on a telescope photo.
    const isCompassRay = (index * 2) % rays === 0;
    const length = !isTip ? 2.9 : isCompassRay ? compassRay : otherRay;
    const angle = (index * Math.PI) / rays;
    return `${(Math.sin(angle) * length).toFixed(2)} ${(-Math.cos(angle) * length).toFixed(2)}`;
  });
  return `M${corners.join('L')}Z`;
}
