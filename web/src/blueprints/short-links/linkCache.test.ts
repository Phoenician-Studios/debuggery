import { expect, it } from 'vitest';
import { LinkCache } from './linkCache.ts';

it('gives back when a link was read, until the copy is too old', () => {
  const cache = new LinkCache(5, 3, 60);
  cache.keep(1, 100);
  expect(cache.use(1, 160)).toBe(100);
  expect(cache.use(1, 160.1)).toBeUndefined();
  expect(cache.use(2, 100)).toBeUndefined();
  expect(cache.size).toBe(0);
});

it('drops the link that was used longest ago when it is full', () => {
  const cache = new LinkCache(5, 2, 60);
  cache.keep(1, 0);
  cache.keep(2, 0);
  cache.use(1, 1);
  cache.keep(3, 2);
  expect([1, 2, 3].map((link) => cache.use(link, 3))).toEqual([0, undefined, 2]);
  expect(cache.size).toBe(2);
});

it('counts a link once when it is read again', () => {
  const cache = new LinkCache(5, 2, 60);
  cache.keep(1, 0);
  cache.keep(2, 0);
  cache.keep(1, 5);
  expect(cache.size).toBe(2);
  expect(cache.use(1, 62)).toBe(5);
  expect(cache.use(2, 62)).toBeUndefined();
});

it('is empty after it is cleared, and fills up again', () => {
  const cache = new LinkCache(5, 2, 60);
  cache.keep(1, 0);
  cache.keep(2, 0);
  cache.clear();
  expect(cache.size).toBe(0);
  cache.keep(4, 1);
  expect(cache.use(4, 2)).toBe(1);
});

it('keeps nothing without room', () => {
  const cache = new LinkCache(5, 0, 60);
  cache.keep(1, 0);
  expect(cache.use(1, 0)).toBeUndefined();
});
