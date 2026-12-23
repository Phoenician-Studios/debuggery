import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shippingCents } from '../src/shipping.js';

test('a $0 threshold makes shipping free on every order', () => {
  const holidaySale = { freeShippingOverCents: 0 };

  assert.equal(shippingCents(1250, holidaySale), 0);
});
