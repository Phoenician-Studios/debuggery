import type { Sample } from './simulate.ts';
import type { WeakSpot } from './weakSpots.ts';

/** Where the replay opens: where things first went wrong, or else at the busiest moment. */
export function momentToOpenAt(samples: readonly Sample[], [first]: readonly WeakSpot[]): number {
  if (first) return sampleAt(samples, first.at);
  const busiest = Math.max(...samples.map(({ requests }) => requests));
  return Math.max(
    0,
    samples.findIndex(({ requests }) => requests === busiest),
  );
}

/** The sample that covers a moment. */
export function sampleAt(samples: readonly Sample[], seconds: number): number {
  return Math.max(
    0,
    samples.findIndex(({ at }) => at >= seconds),
  );
}
