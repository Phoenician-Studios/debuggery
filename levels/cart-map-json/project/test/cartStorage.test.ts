import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadCart, saveCart, type Storage } from '../src/cartStorage.ts';

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
  };
}

test('the cart is still there after a reload', () => {
  const storage = memoryStorage();
  const cart = new Map([
    ['MUG-BLUE', 2],
    ['TEA-EARL', 1],
  ]);

  saveCart(storage, cart);

  assert.deepEqual(loadCart(storage), cart);
});
