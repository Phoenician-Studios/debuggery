import type { Recording } from '../levels/recording.ts';

const raysByDifficulty: Record<Recording['difficulty'], number> = { easy: 4, medium: 6, hard: 8 };

interface StarGlyphProps {
  difficulty: Recording['difficulty'];
  /** Undefined until the Level is solved. */
  bestScore: number | undefined;
}

/**
 * The same star on the map and in the index. Harder Levels have more rays, solved ones are
 * filled in, and a perfect score adds a ring, so nothing depends on telling colours apart.
 */
export function StarGlyph({ difficulty, bestScore }: StarGlyphProps) {
  const isLit = bestScore !== undefined;
  return (
    <svg className="star-glyph" viewBox="-12 -12 24 24" aria-hidden="true" data-lit={isLit}>
      <path d={starPath(raysByDifficulty[difficulty])} />
      {bestScore === 100 && <circle className="star-glyph__ring" r="11" />}
    </svg>
  );
}

function starPath(rays: number): string {
  const corners = Array.from({ length: rays * 2 }, (_, index) => {
    const isTip = index % 2 === 0;
    // The four compass rays are longest, like the flare on a telescope photo.
    const isCompassRay = (index * 2) % rays === 0;
    const length = !isTip ? 2.9 : isCompassRay ? 10 : 6.6;
    const angle = (index * Math.PI) / rays;
    return `${(Math.sin(angle) * length).toFixed(2)} ${(-Math.cos(angle) * length).toFixed(2)}`;
  });
  return `M${corners.join('L')}Z`;
}
