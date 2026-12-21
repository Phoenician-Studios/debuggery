import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sum } from '../src/sum.js';

test('an empty list sums to 0', () => {
  assert.equal(sum([]), 0);
});
