import { expect, it } from 'vitest';
import { momentToOpenAt, sampleAt } from './moments.ts';
import type { Sample } from './simulate.ts';

const samples = [3, 9, 5].map((requests, i) => ({ at: (i + 1) * 10, requests }) as Sample);

it('opens at the first thing that broke', () => {
  expect(momentToOpenAt(samples, [{ id: 'servers', at: 21 }])).toBe(2);
});

it('opens at the busiest moment when nothing broke', () => {
  expect(momentToOpenAt(samples, [])).toBe(1);
  expect(momentToOpenAt([], [])).toBe(0);
});

it('finds the sample a moment falls in', () => {
  expect(sampleAt(samples, 10)).toBe(0);
  expect(sampleAt(samples, 10.5)).toBe(1);
});
