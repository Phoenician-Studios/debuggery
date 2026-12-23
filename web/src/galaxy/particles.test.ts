import { expect, it } from 'vitest';
import { galaxies } from './galaxies.ts';
import { buildSky, floatsPerParticle, parseColor } from './particles.ts';

it('packs whole, finite particles, and fewer of them at lower detail', () => {
  const sky = buildSky(galaxies, 0.1);
  const sparser = buildSky(galaxies, 0.05);
  for (const layer of ['haze', 'dust', 'stars'] as const) {
    expect(sky[layer].length % floatsPerParticle).toBe(0);
    expect(sky[layer].every(Number.isFinite)).toBe(true);
    expect(sparser[layer].length).toBeLessThan(sky[layer].length);
  }
});

it('reads hex colours', () => {
  expect(parseColor('#ff0033')).toEqual([1, 0, 0.2]);
});
