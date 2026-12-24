import { expect, it } from 'vitest';
import { chartGalaxies } from './chart.ts';
import { chartedGalaxies } from './galaxies.ts';
import { progressIn } from './galaxyProgress.ts';

const chart = chartGalaxies(chartedGalaxies, [
  { id: 'js', language: 'javascript', topics: [] },
  { id: 'ts', language: 'typescript', topics: [] },
  { id: 'spring', language: 'java', topics: [] },
]);

it('counts the lit stars of one galaxy', () => {
  expect(progressIn('javascript', chart, { js: 40, spring: 90 })).toEqual({ lit: 1, total: 2 });
  expect(progressIn('python', chart, {})).toEqual({ lit: 0, total: 0 });
});
