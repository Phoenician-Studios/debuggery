import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paginate } from '../src/paginate.js';

const products = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }));
const ids = (result) => result.items.map((p) => p.id);

test('the last page holds whatever is left', () => {
  const result = paginate(products, 3, 10);
  assert.equal(result.totalPages, 3);
  assert.deepEqual(ids(result), [21, 22, 23, 24, 25]);
});

test('a page past the end is empty', () => {
  assert.deepEqual(ids(paginate(products, 4, 10)), []);
});

test('a page size of 1 shows one product per page', () => {
  assert.deepEqual(ids(paginate(products, 7, 1)), [7]);
});

test('no results means one empty page count of 0', () => {
  const result = paginate([], 1, 10);
  assert.equal(result.totalPages, 0);
  assert.deepEqual(result.items, []);
});
