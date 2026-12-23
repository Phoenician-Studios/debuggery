import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LruCache } from '../src/lruCache.ts';

test('a product page that was just viewed stays in the cache', () => {
  const pages = new LruCache<string, string>(2);
  pages.set('/kettle', '<h1>Copper kettle</h1>');
  pages.set('/teapot', '<h1>Glass teapot</h1>');

  pages.get('/kettle');
  pages.set('/mug', '<h1>Enamel mug</h1>');

  assert.equal(pages.has('/kettle'), true, 'the kettle was read most recently');
  assert.equal(pages.has('/teapot'), false, 'the teapot had gone longest unused');
});
