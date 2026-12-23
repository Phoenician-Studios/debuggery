import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toBatches } from './solution.ts';

test('puts what is left over in a smaller last batch', () => {
  assert.deepEqual(toBatches(['ana', 'bo', 'cy', 'dee', 'eli'], 2), [
    ['ana', 'bo'],
    ['cy', 'dee'],
    ['eli'],
  ]);
});

test('makes full batches when the list divides evenly', () => {
  assert.deepEqual(toBatches([1, 2, 3, 4], 2), [
    [1, 2],
    [3, 4],
  ]);
});
