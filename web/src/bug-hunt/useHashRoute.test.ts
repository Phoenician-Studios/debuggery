// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import {
  adminHref,
  galaxyHref,
  homeHref,
  incidentHref,
  isHome,
  levelHref,
  parseRoute,
  replaceHash,
  reviewHref,
  universeHref,
} from './useHashRoute.ts';

it.each([
  [universeHref, { screen: 'map' }],
  ['#/somewhere-else', { screen: 'lost' }],
  ['#/bug-hunt/Not Valid', { screen: 'lost' }],
  [galaxyHref('java'), { screen: 'map', galaxyId: 'java' }],
  [levelHref('pagination-gap'), { screen: 'level', levelId: 'pagination-gap' }],
  [incidentHref('charged-twice'), { screen: 'incident', incidentId: 'charged-twice' }],
  [reviewHref('renew-a-loan'), { screen: 'review', reviewId: 'renew-a-loan' }],
  [adminHref, { screen: 'admin' }],
])('reads %j', (hash, route) => {
  expect(parseRoute(hash)).toEqual(route);
});

it.each([
  ['', true],
  ['#', true],
  [homeHref, true],
  [universeHref, false],
  ['#/somewhere-else', false],
])('knows whether %j is the home page', (hash, expected) => {
  expect(isHome(hash)).toBe(expected);
});

it('replaces the address without adding to the history', () => {
  const onChange = vi.fn();
  window.addEventListener('hashchange', onChange);
  const steps = window.history.length;
  replaceHash('#/dsa/stack/java');
  window.removeEventListener('hashchange', onChange);

  expect(window.location.hash).toBe('#/dsa/stack/java');
  expect(window.history.length).toBe(steps);
  expect(onChange).toHaveBeenCalledOnce();
});
