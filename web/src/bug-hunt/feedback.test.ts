import { expect, it } from 'vitest';
import { comfortAfter } from './feedback.ts';

const withProbes = { hasUnopenedProbes: true };

it('is kind on the second miss only, whatever came in between', () => {
  expect(comfortAfter(['wrong-line'], withProbes)).toBeNull();
  expect(comfortAfter(['wrong-line', 'probe', 'wrong-line'], withProbes)).toMatch(/everyone/);
  expect(comfortAfter(['wrong-line', 'wrong-line', 'wrong-line'], withProbes)).toBeNull();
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
