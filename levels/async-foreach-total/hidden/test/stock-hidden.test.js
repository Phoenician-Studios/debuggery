import assert from 'node:assert/strict';
import { test } from 'node:test';
import { totalStock } from '../src/stock.js';

const later = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 5));

test('no warehouses means no stock', async () => {
  assert.equal(await totalStock([], () => later(1)), 0);
});

test('a warehouse that answers slowly is still counted', async () => {
  const fetchCount = (w) =>
    new Promise((resolve) => setTimeout(() => resolve(w === 'slow' ? 7 : 1), w === 'slow' ? 30 : 1));
  assert.equal(await totalStock(['fast', 'slow', 'fast'], fetchCount), 9);
});

test('a failing warehouse fails the total instead of being skipped', async () => {
  const fetchCount = (w) =>
    w === 'offline' ? Promise.reject(new Error('warehouse offline')) : later(5);
  await assert.rejects(totalStock(['dallas', 'offline'], fetchCount), /warehouse offline/);
});
