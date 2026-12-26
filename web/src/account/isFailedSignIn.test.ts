import { expect, it } from 'vitest';
import { isFailedSignIn } from './isFailedSignIn.ts';

it.each([
  ['?sign-in=failed', true],
  ['?sign-in=anything-else', false],
  ['', false],
])('reads whether signing in failed from %j', (search, hasFailed) => {
  expect(isFailedSignIn(search)).toBe(hasFailed);
});
