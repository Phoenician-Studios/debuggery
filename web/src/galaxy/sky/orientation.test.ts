import { expect, it } from 'vitest';
import { dot } from '../vec3.ts';
import { orientationAt } from './orientation.ts';

it('leaves a flat galaxy alone before it has turned', () => {
  const [x, y, z] = orientationAt({ tilt: [0, 0] }, 0);
  [
    [x, [1, 0, 0]],
    [y, [0, 1, 0]],
    [z, [0, 0, 1]],
  ].forEach(([axis, expected]) => {
    axis?.forEach((value, index) => {
      expect(value).toBeCloseTo(expected?.[index] ?? NaN);
    });
  });
});

it('turns in the plane of the disc, so the axis it spins around stays put', () => {
  const galaxy = { tilt: [0.3, -0.4] } as const;
  const [before, after] = [orientationAt(galaxy, 0), orientationAt(galaxy, 60)];
  expect(after[1]).toEqual(before[1]);
  expect(dot(after[0], before[0])).toBeLessThan(0.99);
  expect(dot(after[0], after[1])).toBeCloseTo(0);
  expect(dot(after[0], after[2])).toBeCloseTo(0);
});
