// @vitest-environment jsdom
import { expect, it, vi } from 'vitest';
import {
  adminHref,
  galaxyHref,
  levelHref,
  parseRoute,
  replaceHash,
  universeHref,
} from './useHashRoute.ts';

it.each([
  ['', { screen: 'map' }],
  [universeHref, { screen: 'map' }],
  ['#', { screen: 'map' }],
  ['#/somewhere-else', { screen: 'lost' }],
  ['#/bug-hunt/Not Valid', { screen: 'lost' }],
  [galaxyHref('java'), { screen: 'map', galaxyId: 'java' }],
  [levelHref('pagination-gap'), { screen: 'level', levelId: 'pagination-gap' }],
  [adminHref, { screen: 'admin' }],
])('reads %j', (hash, route) => {
  expect(parseRoute(hash)).toEqual(route);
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
