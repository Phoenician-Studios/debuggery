import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findRoute } from './solution.ts';

test('finds the way along a line', () => {
  const map = [
    ['Harbor', 'Market'],
    ['Market', 'Museum'],
  ] as const;
  assert.deepEqual(findRoute(map, 'Harbor', 'Museum'), ['Harbor', 'Market', 'Museum']);
});

test('gives null when the stations are not connected', () => {
  const map = [
    ['Harbor', 'Market'],
    ['Airport', 'Stadium'],
  ] as const;
  assert.equal(findRoute(map, 'Harbor', 'Airport'), null);
});
