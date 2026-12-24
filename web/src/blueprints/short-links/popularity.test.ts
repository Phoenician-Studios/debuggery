import { expect, it } from 'vitest';
import { activeLinks } from './morning.ts';
import { Popularity } from './popularity.ts';

it('gives the second link half the clicks of the first', () => {
  const popularity = new Popularity(3);
  expect(popularity.shareOf(0)).toBeCloseTo(6 / 11);
  expect(popularity.shareOf(1)).toBeCloseTo(3 / 11);
});

it('picks links by their share', () => {
  const popularity = new Popularity(3);
  expect([0, 0.54, 0.55, 0.81, 0.82, 0.999].map((luck) => popularity.pick(luck))).toEqual([
    0, 0, 1, 1, 2, 2,
  ]);
});

it('spreads the clicks the way the brief says', () => {
  const popularity = new Popularity(activeLinks);
  const shareOfFirst = (links: number) =>
    Array.from({ length: links }, (_, link) => popularity.shareOf(link)).reduce((a, b) => a + b);
  expect(shareOfFirst(1000)).toBeCloseTo(0.76, 2);
  expect(shareOfFirst(5000)).toBeCloseTo(0.93, 2);
});
