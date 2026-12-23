import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shouldRing } from '../src/bell.js';

test('rings at the limit and not before', () => {
  assert.deepEqual([shouldRing(2), shouldRing(3)], [false, true]);
});
