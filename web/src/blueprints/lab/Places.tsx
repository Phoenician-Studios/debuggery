interface PlacesProps {
  /** How many requests fit at a time. */
  count: number;
  /** The share of them in use, from 0 to 1. */
  busy?: number | undefined;
  isDown?: boolean;
}

/** One small square for each request that fits, lit when it's in use. The words next to it say the same. */
export function Places({ count, busy = 0, isDown = false }: PlacesProps) {
  const lit = isDown ? 0 : litPlaces(count, busy);
  return (
    <span className="places" data-down={isDown} aria-hidden="true">
      {Array.from({ length: count }, (_, place) => (
        <span key={place} data-lit={place < lit} />
      ))}
    </span>
  );
}

/** Rounds up, so anything that's being used at all shows. */
export function litPlaces(count: number, busy: number): number {
  return Math.min(count, Math.ceil(count * busy));
}
