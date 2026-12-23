import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextDeparture } from './solution.ts';

test('finds the first one after a moment in between', () => {
  assert.equal(nextDeparture([15, 30, 45, 60], 31), 45);
  assert.equal(nextDeparture([15, 30, 45, 60], 0), 15);
});

test('returns undefined when nothing leaves any more', () => {
  assert.equal(nextDeparture([15, 30, 45, 60], 61), undefined);
});
