import assert from 'node:assert/strict';
import { test } from 'node:test';
import { longestWithoutRepeat } from './solution.ts';

test('no songs gives zero', () => {
  assert.equal(longestWithoutRepeat([]), 0);
});

test('after a repeat, the stretch keeps the songs that came after the first copy', () => {
  assert.equal(longestWithoutRepeat(['A', 'B', 'C', 'B', 'D', 'E']), 4);
});

test('a copy from before the stretch no longer matters', () => {
  assert.equal(longestWithoutRepeat(['A', 'B', 'B', 'A']), 2);
});

test('the longest stretch can be in the middle', () => {
  assert.equal(longestWithoutRepeat(['A', 'A', 'B', 'C', 'D', 'D', 'A']), 4);
});
