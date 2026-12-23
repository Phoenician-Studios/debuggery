import assert from 'node:assert/strict';
import { test } from 'node:test';
import { itemCount, loadCart, type FetchJson } from '../src/cart.ts';

/** The cart API since its move to the new pricing service, which sends numbers as strings. */
const cartApi: FetchJson = async () => ({
  items: [
    { sku: 'MUG-BLUE', quantity: '2', priceCents: '1500' },
    { sku: 'TEA-EARL', quantity: '3', priceCents: '800' },
  ],
});

test('the cart badge counts every item', async () => {
  const cart = await loadCart(cartApi, 'cart-311');

  assert.equal(itemCount(cart), 5);
});
