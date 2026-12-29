import assert from 'node:assert/strict';
import { test } from 'node:test';
import { totalStock } from '../src/stock.js';

/** A fake inventory API that responds after a short delay, like a real network call. */
function inventoryApi(counts) {
  return (warehouse) =>
    new Promise((resolve) => setTimeout(() => resolve(counts[warehouse]), 5));
}

test('adds up the stock in every warehouse', async () => {
  const fetchCount = inventoryApi({ dallas: 12, denver: 0, detroit: 30 });

  assert.equal(await totalStock(['dallas', 'denver', 'detroit'], fetchCount), 42);
});
