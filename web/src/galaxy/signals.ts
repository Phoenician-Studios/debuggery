import type { FreeArea } from './camera.ts';
import type { Vec3 } from './vec3.ts';

/**
 * Open space between the galaxies, clear of their names and the zoom buttons. The first is on the
 * left, near the front, where it's easiest to notice.
 */
const spots: readonly Vec3[] = [
  [-12, 0, 7],
  [9, 0, 10],
  [0, 0, -29],
  [16, 0, 2],
  [-6, 0, 9.5],
];

/** A tall map looks down more steeply, which leaves its open space somewhere else. */
const tallSpots: readonly Vec3[] = [
  [-14, 0, 9],
  [9, 0, -18],
  [4, 0, 13],
  [-24, 0, -36],
  [24, 0, -36],
];

/** How many Incidents the map has room for. */
export const signalRoom = spots.length;

/** Where an Incident's signal comes from. Undefined when the map is full. */
export function signalPosition(index: number, isTall: boolean): Vec3 | undefined {
  return (isTall ? tallSpots : spots)[index];
}

/**
 * The universe view and the signals agree on this, so the signals land where there's room. The
 * map is square on the smallest phones, and counts as tall there.
 */
export function isTallMap(area: Pick<FreeArea, 'width' | 'height'>): boolean {
  return area.height * 1.02 > area.width;
}
