import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findRoute } from './solution.ts';

test('finds the way along a line', () => {
  const map = [
    ['Harbour', 'Market'],
    ['Market', 'Museum'],
  ] as const;
  assert.deepEqual(findRoute(map, 'Harbour', 'Museum'), ['Harbour', 'Market', 'Museum']);
});

test('gives null when the stations are not connected', () => {
  const map = [
    ['Harbour', 'Market'],
    ['Airport', 'Stadium'],
  ] as const;
  assert.equal(findRoute(map, 'Harbour', 'Airport'), null);
});
