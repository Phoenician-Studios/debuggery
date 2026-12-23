import { expect, it } from 'vitest';
import { adminHref, galaxyHref, levelHref, parseRoute, universeHref } from './useHashRoute.ts';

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
