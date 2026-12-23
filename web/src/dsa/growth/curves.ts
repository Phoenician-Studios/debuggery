import { growths, type Growth } from './growth.ts';

/** The room the curves get, inside the drawing's margins. */
export interface PlotSize {
  width: number;
  height: number;
}

export interface Curve {
  growth: Growth;
  /** Points for an SVG polyline. */
  points: string;
  /** Where the curve ends: at the right edge, or where it leaves through the top. */
  end: { x: number; y: number };
  leavesTop: boolean;
}

const pointsPerCurve = 80;

/** The top of the chart: a little above n log n, so the four cheapest costs always fit. */
export const stepsShown = (n: number) => n * Math.log2(n) * 1.15;

/** Every cost from 1 item up to n, on the same two plain scales. */
export function drawCurves(n: number, { width, height }: PlotSize): readonly Curve[] {
  const top = stepsShown(n);
  return growths.map((growth) => {
    const stepsAt = (items: number) => 10 ** growth.log10Steps(items);
    const leavesTop = stepsAt(n) > top;
    const last = leavesTop ? whereItReaches(stepsAt, top, n) : n;
    const place = (items: number) => ({
      x: ((items - 1) / (n - 1)) * width,
      y: height - (stepsAt(items) / top) * height,
    });
    const points = Array.from({ length: pointsPerCurve + 1 }, (_, index) => {
      const { x, y } = place(1 + ((last - 1) * index) / pointsPerCurve);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return { growth, points: points.join(' '), end: place(last), leavesTop };
  });
}

/** The size at which a cost that only goes up reaches `steps`, found by halving the range. */
function whereItReaches(stepsAt: (items: number) => number, steps: number, n: number): number {
  let low = 1;
  let high = n;
  for (let round = 0; round < 50; round += 1) {
    const middle = (low + high) / 2;
    if (stepsAt(middle) < steps) low = middle;
    else high = middle;
  }
  return low;
}

/**
 * Moves labels apart until there's `gap` between them, and keeps the last one at or before
 * `limit`. The places have to be in ascending order.
 */
export function spreadLabels(places: readonly number[], gap: number, limit: number): number[] {
  const spread: number[] = [];
  for (const place of places) spread.push(Math.max(place, (spread.at(-1) ?? -Infinity) + gap));
  let highest = limit;
  for (let index = spread.length - 1; index >= 0; index -= 1) {
    spread[index] = Math.min(spread[index] ?? highest, highest);
    highest = (spread[index] ?? highest) - gap;
  }
  return spread;
}
