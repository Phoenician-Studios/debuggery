import { describe, expect, it } from 'vitest';
import { lensFor, project, type FreeArea } from './camera.ts';
import { galaxies } from './galaxies.ts';
import { isTallMap, nameNudge, signalPosition, signalRoom } from './signals.ts';
import { distance } from './vec3.ts';
import { poseFor } from './views.ts';

/** The part of the map that's free at each screen size, as the page measures it. */
const areas: Record<string, FreeArea> = {
  'a phone': { left: 0, top: 64, width: 390, height: 443 },
  'a small laptop': { left: 416, top: 56, width: 840, height: 608 },
  'a laptop': { left: 416, top: 56, width: 1000, height: 788 },
  'a big screen': { left: 416, top: 56, width: 1480, height: 968 },
};

const positions = (isTall: boolean) =>
  Array.from({ length: signalRoom }, (_, index) => signalPosition(index, isTall)).filter(
    (position) => position !== undefined,
  );

describe('signalPosition', () => {
  it.each([true, false])('keeps signals out of every galaxy (tall map: %s)', (isTall) => {
    expect(positions(isTall)).toHaveLength(signalRoom);
    for (const position of positions(isTall)) {
      for (const { center, radius } of galaxies) {
        expect(distance(position, center)).toBeGreaterThan(radius);
      }
    }
  });

  it.each(Object.entries(areas))('fits them all on %s, apart from each other', (_, area) => {
    const lens = lensFor(poseFor({ kind: 'universe' }, [], area), area);
    const points = positions(isTallMap(area)).map((position) => project(position, lens));
    // Half of what a finger needs, and on a wide map the name below it.
    const [reach, nameHeight] = isTallMap(area) ? [22, 22] : [76, 62];
    for (const [index, { x, y }] of points.entries()) {
      expect(x).toBeGreaterThan(area.left + reach - 22);
      expect(x).toBeLessThan(area.left + area.width - reach + 22);
      expect(y).toBeGreaterThan(area.top + 22);
      // The map goes on below the free part, as far as it does above it.
      expect(y).toBeLessThan(2 * area.top + area.height - nameHeight - 6);
      for (const other of points.slice(index + 1)) {
        expect(Math.hypot(x - other.x, y - other.y)).toBeGreaterThan(44);
      }
    }
  });

  it('has nowhere to put more than that', () => {
    expect(signalPosition(signalRoom, false)).toBeUndefined();
  });
});

describe('nameNudge', () => {
  it.each([
    ['the left edge', 40, 38],
    ['the middle', 200, 0],
    ['the right edge', 341, -29],
  ])('keeps a name near %s on the map', (_, x, expected) => {
    expect(nameNudge(x, 390)).toBe(expected);
  });
});
