import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shippingCents } from '../src/shipping.js';

test('stores without a threshold use the $50 default', () => {
  assert.equal(shippingCents(4999, {}), 599);
  assert.equal(shippingCents(5000, {}), 0);
});

test('a threshold set to null also means use the default', () => {
  assert.equal(shippingCents(4999, { freeShippingOverCents: null }), 599);
  assert.equal(shippingCents(6000, { freeShippingOverCents: null }), 0);
});

test('a $0 threshold makes even the smallest order ship free', () => {
  assert.equal(shippingCents(1, { freeShippingOverCents: 0 }), 0);
});

test('a custom threshold is respected', () => {
  assert.equal(shippingCents(2999, { freeShippingOverCents: 3000 }), 599);
  assert.equal(shippingCents(3000, { freeShippingOverCents: 3000 }), 0);
});
