import { expect, it } from 'vitest';
import { closeness } from './estimates.ts';

it.each([
  [49, 'too low'],
  [50, 'close'],
  [200, 'close'],
  [201, 'too high'],
])('calls %i for 100 %s', (estimate, expected) => {
  expect(closeness(estimate, 100)).toBe(expected);
});
