import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findRoute } from './solution.ts';

const loop = [
  ['Harbor', 'Market'],
  ['Market', 'Museum'],
  ['Museum', 'Park'],
  ['Park', 'Airport'],
  ['Airport', 'Harbor'],
] as const;

test('prefers the shorter way around, even when it is listed last', () => {
  assert.deepEqual(findRoute(loop, 'Harbor', 'Airport'), ['Harbor', 'Airport']);
  assert.deepEqual(findRoute(loop, 'Harbor', 'Park'), ['Harbor', 'Airport', 'Park']);
});

test('trains also run in the other direction', () => {
  assert.deepEqual(findRoute([['Harbor', 'Market']], 'Market', 'Harbor'), ['Market', 'Harbor']);
});

test("when you're already there, the route is one station", () => {
  assert.deepEqual(findRoute(loop, 'Park', 'Park'), ['Park']);
});

test("a circle in the map doesn't keep it searching forever", () => {
  assert.equal(findRoute(loop, 'Harbor', 'Stadium'), null);
});
