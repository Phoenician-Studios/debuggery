export interface Star {
  x: number;
  y: number;
  radius: number;
}

export interface ConstellationShape {
  stars: readonly Star[];
  /** Pairs of stars to join, by index. Every star is reached without a loop. */
  lines: readonly (readonly [number, number])[];
}

/** The width and height of the square the stars are placed in. */
export const boxSize = 40;
const margin = 3;
const triesPerStar = 24;

/**
 * Draws a constellation with a star for each lesson. The same name always gives the same shape,
 * and adding a lesson keeps the stars that were there.
 */
export function constellationFor(name: string, count: number): ConstellationShape {
  const random = seededRandom(name);
  const stars: Star[] = [];
  while (stars.length < count) stars.push(roomiestSpot(stars, random));
  return { stars, lines: shortestLines(stars) };
}

/** Of a few random places, the one furthest from the stars so far. */
function roomiestSpot(stars: readonly Star[], random: () => number): Star {
  const place = () => margin + random() * (boxSize - 2 * margin);
  const spots = Array.from({ length: triesPerStar }, () => ({
    x: place(),
    y: place(),
    radius: 0.9 + random() * 0.9,
  }));
  const room = (spot: Star) => Math.min(...stars.map((star) => distance(spot, star)), boxSize);
  return spots.reduce((best, spot) => (room(spot) > room(best) ? spot : best));
}

/** Joins the stars one at a time, always with the shortest line to one that's still loose. */
function shortestLines(stars: readonly Star[]): [number, number][] {
  const lines: [number, number][] = [];
  const joined = new Set([0]);
  while (joined.size < stars.length) {
    const options = [...joined].flatMap((from) =>
      stars.flatMap((star, to) => {
        const start = stars[from];
        return start && !joined.has(to) ? [{ from, to, length: distance(start, star) }] : [];
      }),
    );
    const { from, to } = options.reduce((best, line) => (line.length < best.length ? line : best));
    joined.add(to);
    lines.push([from, to]);
  }
  return lines;
}

function distance(a: Star, b: Star): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Numbers from 0 up to 1 that depend only on the text. */
function seededRandom(text: string): () => number {
  let state = 2166136261;
  for (const character of text) {
    state = Math.imul(state ^ (character.codePointAt(0) ?? 0), 16777619);
  }
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507) + 1831565813;
    return ((state ^ (state >>> 13)) >>> 0) / 2 ** 32;
  };
}
