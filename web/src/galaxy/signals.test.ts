import { expect, it } from 'vitest';
import { galaxies } from './galaxies.ts';
import { signalPosition } from './signals.ts';
import { distance } from './vec3.ts';

it('keeps signals out of every galaxy and apart from each other', () => {
  const positions = [0, 1, 2, 3].map(signalPosition);
  for (const [index, position] of positions.entries()) {
    for (const { center, radius } of galaxies) {
      expect(distance(position, center)).toBeGreaterThan(radius);
    }
    for (const other of positions.slice(index + 1)) {
      expect(distance(position, other)).toBeGreaterThan(5);
    }
  }
});
