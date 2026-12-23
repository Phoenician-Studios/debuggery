import type { Galaxy } from '../galaxies.ts';
import { tilt, type Vec3 } from '../vec3.ts';

/** Where a galaxy's own x, y and z axes point in space. */
export type Orientation = readonly [Vec3, Vec3, Vec3];

/** Radians a second. A full turn takes about nine minutes: alive, but never distracting. */
const spinRate = 0.012;

/** A galaxy's lean and how far it has turned after this many seconds. */
export function orientationAt(galaxy: Pick<Galaxy, 'tilt'>, seconds: number): Orientation {
  // Trailing arms: the spiral winds outwards against the way it turns.
  const turn = -seconds * spinRate;
  const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
  return [
    tilt([cos, 0, -sin], galaxy.tilt),
    tilt([0, 1, 0], galaxy.tilt),
    tilt([sin, 0, cos], galaxy.tilt),
  ];
}
