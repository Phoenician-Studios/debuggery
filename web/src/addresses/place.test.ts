import { expect, it } from 'vitest';
import { placeOf, type Place } from './place.ts';
import { routeAt } from './route.ts';

it.each<[address: string, section: Place['section'], shape: Place['shape']]>([
  ['/#/', null, 'article'],
  ['/#/nowhere', null, 'article'],
  ['/#/privacy', null, 'article'],
  ['/#/account', null, 'article'],
  ['/#/settings', null, 'article'],
  ['/#/feedback/bug-hunt/pagination-gap', null, 'article'],
  ['/#/bug-hunt', 'bug-hunt', 'map'],
  ['/#/galaxy/java', 'bug-hunt', 'map'],
  ['/#/bugs?language=java', 'bug-hunt', 'list'],
  ['/#/admin', null, 'article'],
  ['/#/bug-hunt/pagination-gap', 'bug-hunt', 'workspace'],
  ['/#/reviews', 'bug-hunt', 'list'],
  ['/reviews/renew-a-loan', 'bug-hunt', 'workspace'],
  ['/#/incidents', 'incidents', 'list'],
  ['/incidents/charged-twice', 'incidents', 'workspace'],
  ['/#/labs', 'labs', 'list'],
  ['/labs/ticket-sale', 'labs', 'workspace'],
  ['/#/learn', 'learn', 'list'],
  ['/#/lessons/track/java', 'learn', 'article'],
  ['/lessons/closures', 'learn', 'article'],
  ['/#/dsa', 'learn', 'article'],
  ['/dsa/hash-map', 'learn', 'article'],
  ['/#/problems', 'learn', 'list'],
  ['/problems/mailing-batches', 'learn', 'workspace'],
  ['/#/interviews', 'learn', 'list'],
  ['/#/interviews/plan', 'learn', 'list'],
  ['/#/interviews/questions/lesson/closures', 'learn', 'article'],
  ['/#/interviews/news-feed', 'learn', 'article'],
  ['/#/progress', 'progress', 'list'],
])('%s belongs to %s and loads as a %s', (address, section, shape) => {
  expect(placeOf(routeAt(address))).toEqual({ section, shape });
});
