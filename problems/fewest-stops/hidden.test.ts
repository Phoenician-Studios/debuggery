import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findRoute } from './solution.ts';

const loop = [
  ['Harbour', 'Market'],
  ['Market', 'Museum'],
  ['Museum', 'Park'],
  ['Park', 'Airport'],
  ['Airport', 'Harbour'],
] as const;

test('prefers the shorter way round, even when it is listed last', () => {
  assert.deepEqual(findRoute(loop, 'Harbour', 'Airport'), ['Harbour', 'Airport']);
  assert.deepEqual(findRoute(loop, 'Harbour', 'Park'), ['Harbour', 'Airport', 'Park']);
});

test('trains also run in the other direction', () => {
  assert.deepEqual(findRoute([['Harbour', 'Market']], 'Market', 'Harbour'), ['Market', 'Harbour']);
});

test("when you're already there, the route is one station", () => {
  assert.deepEqual(findRoute(loop, 'Park', 'Park'), ['Park']);
});

test("a loop in the map doesn't keep it searching forever", () => {
  assert.equal(findRoute(loop, 'Harbour', 'Stadium'), null);
});
