import { expect, it } from 'vitest';
import { placeOf, type Place } from './place.ts';
import { routeAt } from './route.ts';

it.each<[address: string, section: Place['section'], shape: Place['loading']['shape']]>([
  ['/#/', null, 'article'],
  ['/#/nowhere', null, 'article'],
  ['/#/privacy', null, 'article'],
  ['/#/account', null, 'article'],
  ['/#/feedback/bug-hunt/pagination-gap', null, 'article'],
  ['/#/bug-hunt', 'bug-hunt', 'map'],
  ['/#/galaxy/java', 'bug-hunt', 'map'],
  ['/#/bugs?language=java', 'bug-hunt', 'rows'],
  ['/#/admin', null, 'article'],
  ['/#/bug-hunt/pagination-gap', 'bug-hunt', 'workspace'],
  ['/#/reviews', 'bug-hunt', 'rows'],
  ['/reviews/renew-a-loan', 'bug-hunt', 'workspace'],
  ['/#/incidents', 'incidents', 'rows'],
  ['/incidents/charged-twice', 'incidents', 'workspace'],
  ['/#/labs', 'labs', 'columns'],
  ['/labs/ticket-sale', 'labs', 'workspace'],
  ['/#/learn', 'learn', 'panels'],
  ['/#/lessons/track/java', 'learn', 'article'],
  ['/lessons/closures', 'learn', 'article'],
  ['/#/dsa', 'learn', 'article'],
  ['/dsa/hash-map', 'learn', 'article'],
  ['/#/problems', 'learn', 'cards'],
  ['/problems/mailing-batches', 'learn', 'workspace'],
  ['/#/interviews', 'learn', 'article'],
  ['/#/interviews/plan', 'learn', 'article'],
  ['/#/interviews/questions/lesson/closures', 'learn', 'article'],
  ['/#/interviews/news-feed', 'learn', 'article'],
  ['/#/progress', 'progress', 'overview'],
])('%s belongs to %s and loads as a %s', (address, section, shape) => {
  expect(placeOf(routeAt(address))).toMatchObject({ section, loading: { shape } });
});
