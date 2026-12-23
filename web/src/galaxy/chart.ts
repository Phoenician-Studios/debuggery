import { hashString, seededRandom } from '../random.ts';
import type { Chartable, Constellation, ChartedGalaxy } from './galaxies.ts';
import { add, distance, scale, tilt, type Vec3 } from './vec3.ts';

export interface ChartedStar<L> {
  level: L;
  position: Vec3;
}

export interface ChartedConstellation<L> {
  constellation: Constellation;
  galaxy: ChartedGalaxy;
  /** In play order. Lines on the map join each star to the next. */
  stars: readonly ChartedStar<L>[];
  center: Vec3;
  /** Distance from the center to the farthest star. */
  reach: number;
}

type ChartableLevel = Chartable & { id: string };

const starGap = 1.15;
const longestRow = 6.4;
/** How far each star in turn sits outside or inside the middle of its constellation. */
const shallowZigzag = [0.75, -0.75];
/** A long row is squeezed, so its stars take four depths. These are shares of the galaxy's radius. */
const deepZigzag = [0.19, -0.11, 0.06, -0.22];
/** The most stars that fit in a row at their usual distance. */
const crowd = 6;

/**
 * Gives every Level a place in space. Positions depend only on the Levels themselves, so
 * adding a Level needs no layout work and everyone sees the same sky. Constellations with
 * no Levels are left out, and so are Levels in a language no galaxy covers.
 */
export function chartGalaxies<L extends ChartableLevel>(
  galaxies: readonly ChartedGalaxy[],
  levels: readonly L[],
): ChartedConstellation<L>[] {
  return galaxies.flatMap((galaxy) => {
    const inGalaxy = levels.filter((level) => galaxy.languages.includes(level.language));
    return galaxy.constellations.toReversed().flatMap((constellation) => {
      const members = inGalaxy.filter(
        (level) => galaxy.constellations.find((each) => each.holds(level)) === constellation,
      );
      return members.length > 0 ? [chartConstellation(galaxy, constellation, members)] : [];
    });
  });
}

function chartConstellation<L extends ChartableLevel>(
  galaxy: ChartedGalaxy,
  constellation: Constellation,
  levels: readonly L[],
): ChartedConstellation<L> {
  const outward: Vec3 = [Math.sin(constellation.angle), 0, Math.cos(constellation.angle)];
  const sideways: Vec3 = [Math.cos(constellation.angle), 0, -Math.sin(constellation.angle)];
  const middle = galaxy.radius * 0.6;
  const inSpace = (local: Vec3) => add(galaxy.center, tilt(local, galaxy.tilt));

  const width = Math.min(longestRow, starGap * (levels.length - 1));
  const step = levels.length > 1 ? width / (levels.length - 1) : 0;

  const zigzags =
    levels.length > crowd ? deepZigzag.map((share) => share * galaxy.radius) : shallowZigzag;

  const stars = levels.map((level, index) => {
    const random = seededRandom(hashString(level.id));
    // Alternating in and out keeps neighbours, and their labels, apart.
    const zigzag = levels.length > 1 ? (zigzags[index % zigzags.length] ?? 0) : 0;
    const along = -width / 2 + index * step;
    const out = middle + zigzag + (random() - 0.5) * 0.5;
    const height = (random() - 0.5) * 0.7;
    const local = add(add(scale(outward, out), scale(sideways, along)), [0, height, 0]);
    return { level, position: inSpace(local) };
  });

  const center = inSpace(scale(outward, middle));
  return {
    constellation,
    galaxy,
    stars,
    center,
    reach: Math.max(...stars.map((star) => distance(star.position, center))),
  };
}
