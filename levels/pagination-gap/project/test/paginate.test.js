import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paginate } from '../src/paginate.js';

const products = Array.from({ length: 30 }, (_, i) => ({ id: i + 1, name: `Product ${i + 1}` }));

test('every product shows up on exactly one page', () => {
  const { totalPages } = paginate(products, 1, 10);
  const shown = [];
  for (let page = 1; page <= totalPages; page++) {
    shown.push(...paginate(products, page, 10).items.map((p) => p.id));
  }
  assert.deepEqual(shown, products.map((p) => p.id));
});
