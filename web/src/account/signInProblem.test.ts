import { describe, expect, it } from 'vitest';
import { parseSignInProblem } from './signInProblem.ts';

describe('parseSignInProblem', () => {
  it.each([
    ['?sign-in=cancelled', 'cancelled'],
    ['?other=1&sign-in=failed', 'failed'],
    ['?sign-in=<b>hello</b>', null],
    ['', null],
  ])('reads %j as %j', (search, problem) => {
    expect(parseSignInProblem(search)).toBe(problem);
  });
});
