import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseDailyCounts } from '../src/dailyCounts.js';

test('reads a week of counts for the blue enamel mug', () => {
  assert.deepEqual(parseDailyCounts('12,7,30,10,0,4,9'), [12, 7, 30, 10, 0, 4, 9]);
});
