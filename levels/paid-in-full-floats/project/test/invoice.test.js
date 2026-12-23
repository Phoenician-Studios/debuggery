import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPaidInFull } from '../src/invoice.js';

test('a bill split across three cards counts as paid when the amounts add up', () => {
  assert.equal(isPaidInFull([10.1, 10.2, 10.3], 30.6), true);
});
