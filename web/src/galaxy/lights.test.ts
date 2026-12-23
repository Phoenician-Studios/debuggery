import { expect, it } from 'vitest';
import { chartGalaxies } from './chart.ts';
import { chartedGalaxies } from './galaxies.ts';
import { lightsFor } from './lights.ts';

const levels = [
  { id: 'first', difficulty: 'easy', language: 'javascript', topics: [] },
  { id: 'second', difficulty: 'hard', language: 'javascript', topics: [] },
  { id: 'third', difficulty: 'easy', language: 'java', topics: [] },
] as const;
const chart = chartGalaxies(chartedGalaxies, levels);

it('brightens a galaxy as its stars are lit, and keeps locked ones dim', () => {
  const [none, half, all] = [{}, { first: 40 }, { first: 40, second: 100 }].map(
    (scores) => lightsFor(chart, ['javascript'], scores).energy,
  );
  expect(half?.javascript).toBeGreaterThan(none?.javascript ?? NaN);
  expect(all?.javascript).toBeGreaterThan(half?.javascript ?? NaN);
  expect(none?.java).toBeLessThan(none?.javascript ?? NaN);
  expect(none?.python).toBe(none?.java);
});

it('shows a beacon for every star in an open galaxy, lit once solved', () => {
  const { beacons } = lightsFor(chart, ['javascript'], { first: 40 });
  expect(beacons.map(({ id, isLit }) => [id, isLit])).toEqual([
    ['first', true],
    ['second', false],
  ]);
});

it('gives harder stars their own colour and a bigger size', () => {
  const [easy, hard] = lightsFor(chart, ['javascript'], {}).beacons;
  expect(hard?.color).not.toEqual(easy?.color);
  expect(hard?.magnitude).toBeGreaterThan(easy?.magnitude ?? NaN);
});
