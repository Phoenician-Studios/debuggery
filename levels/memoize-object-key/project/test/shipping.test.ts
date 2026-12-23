import assert from 'node:assert/strict';
import { test } from 'node:test';
import { quoteShipping } from '../src/shipping.ts';

test('two customers with different parcels get different quotes', () => {
  const light = quoteShipping({ weightKg: 1, postcode: 'N4 2QT' });
  const heavy = quoteShipping({ weightKg: 12, postcode: 'W9 1LA' });

  assert.equal(light, 420);
  assert.equal(heavy, 2460);
});
