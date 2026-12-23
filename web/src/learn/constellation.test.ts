import { describe, expect, it } from 'vitest';
import { boxSize, constellationFor } from './constellation.ts';

describe('constellationFor', () => {
  it.each([1, 5, 12])('places %i stars inside the box and joins them all', (count) => {
    const { stars, lines } = constellationFor('java', count);
    expect(stars).toHaveLength(count);
    for (const { x, y } of stars) {
      expect(Math.min(x, y)).toBeGreaterThan(0);
      expect(Math.max(x, y)).toBeLessThan(boxSize);
    }
    const reached = new Set([0]);
    for (const [from, to] of lines) {
      expect(reached.has(from)).toBe(true);
      expect(reached.has(to)).toBe(false);
      reached.add(to);
    }
    expect(reached.size).toBe(count);
  });

  it('gives a subject the same shape every time, and its own', () => {
    expect(constellationFor('java', 7)).toEqual(constellationFor('java', 7));
    expect(constellationFor('java', 7)).not.toEqual(constellationFor('react', 7));
  });

  it('keeps the stars it had when a lesson is added', () => {
    const before = constellationFor('java', 7).stars;
    expect(constellationFor('java', 8).stars.slice(0, 7)).toEqual(before);
  });
});
