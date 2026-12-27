import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toBatches } from './solution.ts';

test('an empty list gives no batches', () => {
  assert.deepEqual(toBatches([], 3), []);
});

test('a size larger than the list gives one batch', () => {
  assert.deepEqual(toBatches(['ana'], 10), [['ana']]);
});

test('the list passed in is left as it was', () => {
  const recipients = ['ana', 'bo', 'cy'];
  toBatches(recipients, 2);
  assert.deepEqual(recipients, ['ana', 'bo', 'cy']);
});

test('a size of zero or less throws a RangeError', () => {
  assert.throws(() => toBatches([1, 2], 0), RangeError);
  assert.throws(() => toBatches([1, 2], -1), RangeError);
});

test("a size that isn't a whole number throws a RangeError", () => {
  assert.throws(() => toBatches([1, 2, 3], 2.5), RangeError);
  assert.throws(() => toBatches([1, 2, 3], NaN), RangeError);
});
