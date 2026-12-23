import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceRange } from '../src/priceRange.js';

const products = (...prices) => prices.map((priceCents, i) => ({ name: `Item ${i}`, priceCents }));

test('prices with different numbers of digits are compared as numbers', () => {
  assert.deepEqual(priceRange(products(5, 40, 300, 2000)), { lowestCents: 5, highestCents: 2000 });
  assert.deepEqual(priceRange(products(12000, 899, 75)), { lowestCents: 75, highestCents: 12000 });
});

test('a category with one product has the same lowest and highest price', () => {
  assert.deepEqual(priceRange(products(1999)), { lowestCents: 1999, highestCents: 1999 });
});

test('the order of the products does not matter', () => {
  assert.deepEqual(priceRange(products(100, 9, 10, 1000, 99)), { lowestCents: 9, highestCents: 1000 });
});

test('the products array is left in its original order', () => {
  const list = products(300, 20, 1);
  priceRange(list);
  assert.deepEqual(list.map((p) => p.priceCents), [300, 20, 1]);
});
