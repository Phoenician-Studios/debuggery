import { expect, it } from 'vitest';
import { pageAt } from './sitePage.ts';

it.each([
  ['/#/bug-hunt/pagination-gap', '/bug-hunt/pagination-gap'],
  ['/#/bugs?search=my-secret', '/bugs'],
  ['', null],
  ['/#/', null],
  ['/#/<script>', null],
  [`/#/${'a'.repeat(200)}`, null],
])('reads the page in %s', (address, page) => {
  expect(pageAt(address)).toBe(page);
});
