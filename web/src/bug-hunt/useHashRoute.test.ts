// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import {
  adminHref,
  currentAddress,
  galaxyHref,
  homeHref,
  incidentHref,
  isHome,
  levelHref,
  openAddress,
  parseRoute,
  replaceAddress,
  reviewHref,
  universeHref,
} from './useHashRoute.ts';

it.each([
  [universeHref, { screen: 'map' }],
  ['/#/somewhere-else', { screen: 'lost' }],
  ['/#/bug-hunt/Not Valid', { screen: 'lost' }],
  [galaxyHref('java'), { screen: 'map', galaxyId: 'java' }],
  [levelHref('pagination-gap'), { screen: 'level', levelId: 'pagination-gap' }],
  [incidentHref('charged-twice'), { screen: 'incident', incidentId: 'charged-twice' }],
  [reviewHref('renew-a-loan'), { screen: 'review', reviewId: 'renew-a-loan' }],
  [adminHref, { screen: 'admin' }],
])('reads %j', (address, route) => {
  expect(parseRoute(address)).toEqual(route);
});

it.each([
  ['/', true],
  [homeHref, true],
  [universeHref, false],
  ['/#/somewhere-else', false],
])('knows whether %j is the home page', (address, expected) => {
  expect(isHome(address)).toBe(expected);
});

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
