import { boxSize, constellationFor } from './constellation.ts';

interface ConstellationProps {
  /** Decides the shape. */
  name: string;
  /** For each lesson, whether its star is lit. */
  lit: readonly boolean[];
  /** For each lesson, whether to dim its star because it's not at the depth the reader chose. */
  dimmed?: readonly boolean[];
}

/** A star for each lesson in a subject. Only decoration: the card gives the numbers. */
export function Constellation({ name, lit, dimmed = [] }: ConstellationProps) {
  const { stars, lines } = constellationFor(name, lit.length);
  return (
    <svg className="constellation" viewBox={`0 0 ${boxSize} ${boxSize}`} aria-hidden="true">
      {lines.map(([from, to]) => (
        <line
          key={to}
          x1={stars[from]?.x}
          y1={stars[from]?.y}
          x2={stars[to]?.x}
          y2={stars[to]?.y}
        />
      ))}
      {stars.map(({ x, y, radius }, index) => (
        <circle
          key={`${x},${y}`}
          className={lit[index] ? 'is-lit' : undefined}
          opacity={dimmed[index] ? 0.3 : undefined}
          cx={x}
          cy={y}
          r={radius}
        />
      ))}
    </svg>
  );
}
