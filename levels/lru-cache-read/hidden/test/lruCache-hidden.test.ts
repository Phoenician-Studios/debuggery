import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LruCache } from '../src/lruCache.ts';

test('with no reads, the first key in is the first key out', () => {
  const cache = new LruCache<string, number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  assert.deepEqual(
    ['a', 'b', 'c'].map((key) => cache.has(key)),
    [false, true, true],
  );
});

test('reads keep refreshing the keys they touch', () => {
  const cache = new LruCache<string, number>(3);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('c', 3);
  cache.get('a');
  cache.get('b');
  cache.set('d', 4);
  assert.equal(cache.has('c'), false);
  assert.equal(cache.get('a'), 1);
  assert.equal(cache.get('b'), 2);
  assert.equal(cache.get('d'), 4);
});

test('a stored value of 0 still counts as used when read', () => {
  const cache = new LruCache<string, number>(2);
  cache.set('zero', 0);
  cache.set('one', 1);
  assert.equal(cache.get('zero'), 0);
  cache.set('two', 2);
  assert.equal(cache.has('zero'), true);
  assert.equal(cache.has('one'), false);
});

test('reading a missing key returns undefined and stores nothing', () => {
  const cache = new LruCache<string, number>(1);
  cache.set('a', 1);
  assert.equal(cache.get('missing'), undefined);
  assert.equal(cache.has('missing'), false);
  assert.equal(cache.has('a'), true);
});

test('setting an existing key updates it and refreshes it', () => {
  const cache = new LruCache<string, number>(2);
  cache.set('a', 1);
  cache.set('b', 2);
  cache.set('a', 10);
  cache.set('c', 3);
  assert.equal(cache.get('a'), 10);
  assert.equal(cache.has('b'), false);
});
