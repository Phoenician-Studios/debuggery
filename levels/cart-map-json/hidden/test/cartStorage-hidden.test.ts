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

test('a loaded cart is a real Map that the rest of the app can use', () => {
  const storage = memoryStorage();
  saveCart(storage, new Map([['SPOON', 4]]));
  const cart = loadCart(storage);
  assert.ok(cart instanceof Map);
  assert.equal(cart.get('SPOON'), 4);
});

test('an empty cart round-trips as empty', () => {
  const storage = memoryStorage();
  saveCart(storage, new Map());
  assert.equal(loadCart(storage).size, 0);
});

test('a first visit with nothing saved starts with an empty cart', () => {
  assert.equal(loadCart(memoryStorage()).size, 0);
});

test('saving again replaces the old cart', () => {
  const storage = memoryStorage();
  saveCart(storage, new Map([['PLATE', 1]]));
  saveCart(storage, new Map([['BOWL', 3]]));
  assert.deepEqual([...loadCart(storage)], [['BOWL', 3]]);
});
