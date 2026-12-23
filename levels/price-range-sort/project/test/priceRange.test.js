import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceRange } from '../src/priceRange.js';

test('the garden tools filter spans the cheapest and most expensive tool', () => {
  const gardenTools = [
    { name: 'Hand trowel', priceCents: 999 },
    { name: 'Seed packet', priceCents: 150 },
    { name: 'Leaf rake', priceCents: 2500 },
    { name: 'Twine', priceCents: 450 },
  ];

  assert.deepEqual(priceRange(gardenTools), { lowestCents: 150, highestCents: 2500 });
});
