import { expect, it } from 'vitest';
import { comfortAfter, describeLatest, isRight, isStuck } from './feedback.ts';
import type { RoundMove } from './round.ts';

const withProbes = { hasUnopenedProbes: true };

it('says what a lead costs and why the line is fine', () => {
  expect(describeLatest({ moves: ['lead'], reply: 'It has to ship.' }, true)).toBe(
    'Not quite. −5. It has to ship.',
  );
  expect(describeLatest({ moves: ['wrong-line'], reply: null }, true)).toBe(
    'That isn’t the line that causes it. −15.',
  );
  expect(describeLatest({ moves: [], reply: null }, true)).toBe('');
});

it('counts finding the line and fixing it as right, and nothing else', () => {
  const moves: RoundMove[] = [
    'probe',
    'lead',
    'wrong-line',
    'right-line',
    'wrong-fix',
    'right-fix',
  ];
  expect(moves.filter(isRight)).toEqual(['right-line', 'right-fix']);
  expect(isRight(undefined)).toBe(false);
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
  expect(comfortAfter(misses, withProbes)).toMatch(/Inspect a value/);
  expect(comfortAfter(misses, { hasUnopenedProbes: false })).toMatch(/the values you’ve inspected/);
  expect(comfortAfter(['wrong-line', 'right-line', 'wrong-fix'], withProbes)).toMatch(
    /a case the fix misses/,
  );
});

it('explains what a step is the first time a value is shown', () => {
  const said = (moves: RoundMove[]) => describeLatest({ moves, reply: null }, false);
  expect(said(['probe'])).toBe('Value shown. Steps count in the order the code ran.');
  expect(said(['probe', 'wrong-line', 'probe'])).toBe('Value shown.');
});

it('leaves the price out in practice', () => {
  const said = (move: 'wrong-line' | 'wrong-fix') =>
    describeLatest({ moves: [move], reply: null }, false);
  expect(said('wrong-line')).toBe('That isn’t the line that causes it.');
  expect(said('wrong-fix')).toBe('That fix still fails the hidden tests.');
  expect(describeLatest({ moves: ['lead'], reply: 'Look again.' }, false)).toBe(
    'Not quite. Look again.',
  );
});

it('counts somebody as stuck from the third wrong line, right after it', () => {
  expect(isStuck([])).toBe(false);
  expect(isStuck(['wrong-line', 'wrong-line'])).toBe(false);
  expect(isStuck(['wrong-line', 'lead', 'wrong-line'])).toBe(true);
  expect(isStuck(['wrong-line', 'lead', 'wrong-line', 'probe'])).toBe(false);
  expect(isStuck(['wrong-line', 'wrong-line', 'right-line', 'wrong-fix'])).toBe(false);
});
