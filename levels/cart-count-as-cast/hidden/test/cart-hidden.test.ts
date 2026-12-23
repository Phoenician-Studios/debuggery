import assert from 'node:assert/strict';
import { test } from 'node:test';
import { itemCount, loadCart, subtotalCents, type FetchJson } from '../src/cart.ts';

const answering =
  (body: unknown): FetchJson =>
  async () =>
    body;

test('the subtotal is a number of cents, not a string', async () => {
  const cart = await loadCart(
    answering({ items: [{ sku: 'SPOON', quantity: '4', priceCents: '250' }] }),
    'c1',
  );
  assert.equal(subtotalCents(cart), 1000);
});

test('the cart it returns really has numbers where the type says numbers', async () => {
  const cart = await loadCart(
    answering({ items: [{ sku: 'PLATE', quantity: '1', priceCents: '1999' }] }),
    'c2',
  );
  assert.equal(typeof cart.items[0]?.quantity, 'number');
  assert.equal(typeof cart.items[0]?.priceCents, 'number');
});

test('the old API, which sent real numbers, still works', async () => {
  const cart = await loadCart(
    answering({ items: [{ sku: 'BOWL', quantity: 2, priceCents: 1200 }] }),
    'c3',
  );
  assert.equal(itemCount(cart), 2);
  assert.equal(subtotalCents(cart), 2400);
});

test('a quantity that is not a number is rejected instead of passed along', async () => {
  await assert.rejects(
    loadCart(answering({ items: [{ sku: 'CUP', quantity: 'two', priceCents: '500' }] }), 'c4'),
    /quantity/,
  );
});
