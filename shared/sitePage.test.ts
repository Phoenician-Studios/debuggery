import { expect, it } from 'vitest';
import { pageAt } from './sitePage.ts';

it.each([
  ['/#/bug-hunt/pagination-gap', '/bug-hunt/pagination-gap'],
  ['/#/bugs?search=my-secret', '/bugs'],
  ['/lessons/java-arrays', '/lessons/java-arrays'],
  ['/dsa/hash-map#java', '/dsa/hash-map'],
  ['', null],
  ['/#/', null],
  ['/#/<script>', null],
  [`/#/${'a'.repeat(200)}`, null],
])('reads the page in %s', (address, page) => {
  expect(pageAt(address)).toBe(page);
});
