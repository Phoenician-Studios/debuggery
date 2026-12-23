import { expect, it } from 'vitest';
import { galaxies } from '../galaxies.ts';
import { buildSky, floatsPerParticle, parseColor, type Sky } from './particles.ts';

const layersOf = ({ farStars, galaxies: built }: Sky) => [
  farStars,
  ...built.flatMap(({ stars, haze }) => [stars, haze]),
];

it('packs whole, finite particles, and fewer of them at lower detail', () => {
  const layers = layersOf(buildSky(galaxies, 0.1));
  const sparser = layersOf(buildSky(galaxies, 0.02));
  expect(layers).toHaveLength(1 + galaxies.length * 2);
  layers.forEach((layer, index) => {
    expect(layer.length % floatsPerParticle).toBe(0);
    expect(layer.every(Number.isFinite)).toBe(true);
    expect(sparser[index]?.length).toBeLessThan(layer.length);
  });
});

it('reads hex colours', () => {
  expect(parseColor('#ff0033')).toEqual([1, 0, 0.2]);
});
