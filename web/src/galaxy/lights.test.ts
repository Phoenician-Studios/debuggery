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

it('brightens a galaxy as its stars are lit, and keeps one without Levels dim', () => {
  const [none, half, all] = [{}, { first: 40 }, { first: 40, second: 100 }].map(
    (scores) => lightsFor(chart, scores).energy,
  );
  expect(half?.javascript).toBeGreaterThan(none?.javascript ?? NaN);
  expect(all?.javascript).toBeGreaterThan(half?.javascript ?? NaN);
  expect(none?.java).toBe(none?.javascript);
  expect(none?.python).toBeLessThan(none?.java ?? NaN);
});

it('shows a beacon for every star, lit once solved', () => {
  const { beacons } = lightsFor(chart, { first: 40 });
  expect(beacons.map(({ id, isLit }) => [id, isLit])).toEqual([
    ['first', true],
    ['second', false],
    ['third', false],
  ]);
});

it('gives harder stars their own colour and a bigger size', () => {
  const [easy, hard] = lightsFor(chart, {}).beacons;
  expect(hard?.color).not.toEqual(easy?.color);
  expect(hard?.magnitude).toBeGreaterThan(easy?.magnitude ?? NaN);
});
