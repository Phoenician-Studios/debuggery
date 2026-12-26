// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import { currentAddress, openAddress, replaceAddress } from './currentAddress.ts';
import { universeHref } from './hrefs.ts';

it('opens an address with a step for the Back button', () => {
  window.history.replaceState(null, '', '/');
  expect(currentAddress()).toBe('/');
  const steps = window.history.length;
  openAddress(universeHref);
  expect(currentAddress()).toBe(universeHref);
  expect(window.history.length).toBe(steps + 1);
});

it('replaces the address without adding to the history', () => {
  const onChange = vi.fn();
  window.addEventListener('hashchange', onChange);
  const steps = window.history.length;
  replaceAddress('/#/dsa/stack/java');
  window.removeEventListener('hashchange', onChange);

  expect(currentAddress()).toBe('/#/dsa/stack/java');
  expect(window.history.length).toBe(steps);
  expect(onChange).toHaveBeenCalledOnce();
});

it.each([
  ['/', '/'],
  ['/#/bugs', '/#/bugs'],
  ['/?from=elsewhere#/bugs', '/#/bugs'],
  ['/lessons/java-arrays', '/lessons/java-arrays'],
  ['/lessons/java-arrays#main', '/lessons/java-arrays'],
  ['/lessons/java-arrays#/bugs', '/#/bugs'],
  ['/dsa/hash-map', '/dsa/hash-map'],
  ['/dsa/hash-map#java', '/dsa/hash-map#java'],
  ['/dsa/hash-map/?from=elsewhere#java', '/dsa/hash-map#java'],
  ['/dsa/hash-map#main', '/dsa/hash-map'],
  ['/nowhere/at/all#java', '/nowhere/at/all'],
  ['/#/', '/#/'],
  ['/#/labs/', '/#/labs'],
  ['/#/bug-hunt/pagination-gap/', '/#/bug-hunt/pagination-gap'],
  ['/#/bugs/?language=java', '/#/bugs?language=java'],
  ['/#/bugs?q=a/', '/#/bugs?q=a/'],
  ['/lessons/java-arrays/', '/lessons/java-arrays'],
])('is at %s as %s', (url, address) => {
  window.history.replaceState(null, '', url);
  expect(currentAddress()).toBe(address);
  window.history.replaceState(null, '', '/');
});
