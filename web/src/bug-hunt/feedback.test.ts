import { expect, it } from 'vitest';
import { comfortAfter, describeLatest } from './feedback.ts';

const withProbes = { hasUnopenedProbes: true };

it('says what a lead costs and why the line is fine', () => {
  expect(describeLatest({ moves: ['lead'], reply: 'It has to ship.' })).toBe(
    'Not quite. −5. It has to ship.',
  );
  expect(describeLatest({ moves: ['wrong-line'], reply: null })).toBe('That line is fine. −15.');
  expect(describeLatest({ moves: [], reply: null })).toBe('');
});

it('is kind on the second miss only, whatever came in between', () => {
  expect(comfortAfter(['wrong-line'], withProbes)).toBeNull();
  expect(comfortAfter(['wrong-line', 'probe', 'wrong-line'], withProbes)).toMatch(/everyone/);
  expect(comfortAfter(['wrong-line', 'wrong-line', 'wrong-line'], withProbes)).toBeNull();
});

it('leaves a lead to its own reply', () => {
  expect(comfortAfter(['wrong-line', 'lead'], withProbes)).toBeNull();
  expect(comfortAfter(['lead', 'wrong-line'], withProbes)).toBeNull();
});

it('stays quiet when the latest move was not a miss', () => {
  expect(comfortAfter([], withProbes)).toBeNull();
  expect(comfortAfter(['wrong-line', 'wrong-line', 'right-line'], withProbes)).toBeNull();
});

it('suggests something the player can still do', () => {
  const misses = ['wrong-line', 'wrong-line'] as const;
  expect(comfortAfter(misses, withProbes)).toMatch(/A probe shows/);
  expect(comfortAfter(misses, { hasUnopenedProbes: false })).toMatch(/what the probes show/);
  expect(comfortAfter(['wrong-line', 'right-line', 'wrong-fix'], withProbes)).toMatch(
    /a case the fix misses/,
  );
});
