import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RecentCache } from './solution.ts';

test('gives back what you stored', () => {
  const cache = new RecentCache<string>(2);
  cache.set('beach', 'blue');
  assert.equal(cache.get('beach'), 'blue');
  assert.equal(cache.get('forest'), undefined);
});

test('evicts the value that has gone unused the longest', () => {
  const cache = new RecentCache<string>(2);
  cache.set('beach', 'blue');
  cache.set('forest', 'green');
  cache.set('city', 'gray');
  assert.equal(cache.get('beach'), undefined);
  assert.equal(cache.get('forest'), 'green');
  assert.equal(cache.get('city'), 'gray');
});
