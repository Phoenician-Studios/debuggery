import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RecentCache } from './solution.ts';

test('reading a value counts as using it', () => {
  const cache = new RecentCache<number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.get('a');
  cache.set('c', 3);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('b'), undefined);
});

test('replacing a value counts as using it', () => {
  const cache = new RecentCache<number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('a', 10);
  cache.set('c', 3);
  assert.equal(cache.get('a'), 10);
  assert.equal(cache.get('b'), undefined);
});

test("replacing a value doesn't evict another one", () => {
  const cache = new RecentCache<number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('b', 20);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('b'), 20);
});

test("looking for something that isn't there changes nothing", () => {
  const cache = new RecentCache<number>(1);
  cache.set('a', 1);
  cache.get('b');
  assert.equal(cache.get('a'), 1);
});

test('zero is a value like any other', () => {
  const cache = new RecentCache<number>(2);
  cache.set('a', 0);
  cache.set('b', 2);
  assert.equal(cache.get('a'), 0);
  cache.set('c', 3);
  assert.equal(cache.get('a'), 0);
});

test('keeps the right values through 100,000 calls', () => {
  const cache = new RecentCache<number>(1_000);
  for (let i = 0; i < 49_998; i += 1) {
    cache.set(`photo ${i}`, i);
    cache.get('photo 0');
  }
  assert.equal(cache.get('photo 0'), 0);
  assert.equal(cache.get('photo 49997'), 49_997);
  assert.equal(cache.get('photo 48999'), 48_999);
  assert.equal(cache.get('photo 48998'), undefined);
});
