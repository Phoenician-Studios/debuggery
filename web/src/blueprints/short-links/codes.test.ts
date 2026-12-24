import { expect, it } from 'vitest';
import { seededRandom } from '../../random.ts';
import { guessesThatOpen, randomCode, shareTaken } from './codes.ts';
import { firstDesign } from './design.ts';

it.each([
  [4, 1],
  [5, 0.327],
  [6, 0.0053],
])('has given out this much of the codes with %i characters: %d', (length, share) => {
  expect(shareTaken(length)).toBeCloseTo(share, 3);
});

it.each([
  [5, 327],
  [6, 5],
  [7, 0],
])('lets someone guess random codes with %i characters %i times', (codeLength, opened) => {
  expect(guessesThatOpen({ ...firstDesign, codeLength })).toBe(opened);
});

it('lets someone guess every code that counts up, however long it is', () => {
  expect(guessesThatOpen({ ...firstDesign, codeLength: 10, codes: 'count-up' })).toBe(1000);
});

it('makes codes of the right length', () => {
  expect(randomCode(6, seededRandom(1))).toMatch(/^[a-zA-Z0-9]{6}$/);
});
