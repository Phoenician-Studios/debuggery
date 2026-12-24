import { expect, it } from 'vitest';
import { measureLoad, shareForCache, sums, whyTheyDiffer } from './estimate.ts';
import { newLinksPerSecond, weekday } from './morning.ts';
import type { Sample } from './simulate.ts';

const sample = (at: number, load: Partial<Sample>) => ({ at, ...load }) as Sample;

it('adds up to about what a normal morning brings', () => {
  expect(sums).toMatchObject({ clicks: 810, newLinks: newLinksPerSecond, reads: 200, taken: 33 });
  expect(sums.clicks / weekday.clicksPerSecond).toBeCloseTo(1, 1);
  expect(shareForCache).toBe(75);
});

it('takes the busiest slice, and the cache over the whole morning', () => {
  const samples = [
    sample(5, { requests: 500, databaseReads: 50, lookups: 100, lookupsFromCache: 50 }),
    sample(10, { requests: 5000, databaseReads: 25, lookups: 300, lookupsFromCache: 290 }),
  ];
  expect(measureLoad(samples)).toEqual({ requests: 1000, reads: 10, fromCache: 0.85 });
  expect(measureLoad([])).toEqual({ requests: 0, reads: 0, fromCache: 0 });
});

it('explains a run that came out differently', () => {
  const calm = { requests: 820, reads: 90, fromCache: 0.9 };
  expect(whyTheyDiffer(calm)).toEqual([expect.stringMatching(/answered 90 of 100/)]);
  expect(whyTheyDiffer({ ...calm, requests: 1500 })[0]).toMatch(/click again/);
  expect(whyTheyDiffer({ ...calm, reads: 200 })).toEqual([expect.stringMatching(/had to wait/)]);
});
