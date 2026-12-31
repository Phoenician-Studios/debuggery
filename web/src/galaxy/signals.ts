import type { FreeArea } from './camera.ts';
import type { Vec3 } from './vec3.ts';

/** How the map is spread out. A tall map looks down more steeply, and a small one is a short phone. */
export type MapLayout = 'tall' | 'small' | 'wide';

/**
 * Open space for the Incidents, clear of the galaxies, their names, the map's buttons and each
 * other. The camera leaves that space somewhere else in each layout. The first spot is on the
 * left, near the front, where it's easiest to notice.
 */
const spots: Readonly<Record<MapLayout, readonly Vec3[]>> = {
  tall: [
    [-15.5, 0, 7],
    [8, 0, -7],
    [11, 0, 12],
    [-8, 0, -7],
    [24, 0, -27],
    [-22, 0, -21],
    [-3, 0, -19],
    [-25, 0, -44],
    [25, 0, -44],
    [-1, 0, 12],
  ],
  small: [
    [-14, 0, 5],
    [10, 0, -9],
    [15, 0, 4],
    [-9, 0, -9],
    [30, 0, -64],
    [-35, 0, -38],
    [1, 0, -17],
    [40, 0, -51],
    [-31, 0, -60],
    [1, 0, -64],
  ],
  wide: [
    [-13, 0, 7],
    [11, 0, 1],
    [19, 0, -29],
    [-13, 0, -13],
    [8, 0, 7],
    [-30, 0, -36],
    [44, 0, -63],
    [8, 0, -11],
    [-1, 0, -42],
    [-10, 0, 1],
  ],
};

/** How many Incidents the map has room for. */
export const signalRoom = spots.wide.length;

/**
 * The Incidents on the map, each at the index of its spot. When there are more than fit, they share
 * the spots in turn: with room for ten, the eleventh waits for the first to be resolved. An Incident
 * has only one spot it can be in, so a signal never moves to another.
 */
export function signaledOnMap<Incident>(
  incidents: readonly Incident[],
  isResolved: (incident: Incident) => boolean,
  room = signalRoom,
): readonly Incident[] {
  return incidents.slice(0, room).map((first, spot) => {
    const sharing = incidents.filter((_, index) => index % room === spot);
    return sharing.find((incident) => !isResolved(incident)) ?? first;
  });
}

/** Where an Incident's signal comes from. Undefined when the map is full. */
export function signalPosition(index: number, layout: MapLayout): Vec3 | undefined {
  return spots[layout][index];
}

/** Half of the widest name, which is 9rem, and a little space. */
const nameReach = 78;

/** How far to move the name of a signal at `x` sideways, so that it stays on the map. */
export function nameNudge(x: number, mapWidth: number): number {
  return Math.max(0, nameReach - x) - Math.max(0, x + nameReach - mapWidth);
}

/**
 * The universe view and the signals agree on this, so the signals land where there's room. The
 * map is wider than it is tall on short phones.
 */
export function layoutOf({ width, height }: Pick<FreeArea, 'width' | 'height'>): MapLayout {
  if (height * 1.2 > width) return 'tall';
  return width < 700 ? 'small' : 'wide';
}
