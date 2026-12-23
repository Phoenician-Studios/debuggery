import { boxSize, constellationFor } from './constellation.ts';

/** A star for each lesson in a subject. Only decoration: the card says how many there are. */
export function Constellation({ name, count }: { name: string; count: number }) {
  const { stars, lines } = constellationFor(name, count);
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
      {stars.map(({ x, y, radius }) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r={radius} />
      ))}
    </svg>
  );
}
