import { expect, it } from 'vitest';
import { distanceTo, wordsIn } from './matchWords.ts';

it('splits a search into plain words', () => {
  expect(wordsIn('  Race-conditions, “N+1”?')).toEqual(['race', 'conditions', '“n+1”']);
  expect(wordsIn('   ')).toEqual([]);
});

it.each([
  ['cart', ['The cart that emptied itself', ''], 0],
  ['car', ['The cart that emptied itself', ''], 0.5],
  ['carts', ['The cart that emptied itself', ''], 0.5],
  ['refresh', ['The cart', 'It empties on refresh.'], 1],
  ['cart refresh', ['The cart', 'It empties on refresh.'], 1],
  ['cart invoice', ['The cart', 'It empties on refresh.'], Infinity],
  ['art', ['The cart', ''], Infinity],
])('“%s” in %j is %d away', (search, texts, distance) => {
  expect(distanceTo(wordsIn(search), texts)).toBe(distance);
});
