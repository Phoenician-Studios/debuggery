import { expect, it } from 'vitest';
import { placeOf, shapeOf, type Place } from './places.ts';

it.each<[string, Place['section'], boolean]>([
  ['', null, false],
  ['/#/', null, false],
  ['/#/privacy', null, false],
  ['/#/account', null, false],
  ['/#/feedback/learn', null, false],
  ['/#/nowhere', null, false],
  ['/#/bug-hunt', 'bug-hunt', false],
  ['/#/galaxy/java', 'bug-hunt', false],
  ['/#/bugs', 'bug-hunt', false],
  ['/#/bugs?language=java', 'bug-hunt', false],
  ['/#/admin', 'bug-hunt', false],
  ['/#/bug-hunt/pagination-gap', 'bug-hunt', true],
  ['/#/reviews', 'bug-hunt', false],
  ['/#/reviews/renew-a-loan', 'bug-hunt', true],
  ['/#/incidents', 'incidents', false],
  ['/#/incidents/charged-twice', 'incidents', true],
  ['/#/labs', 'labs', false],
  ['/#/blueprints/ticket-sale', 'labs', true],
  ['/#/interviews', 'learn', false],
  ['/#/interviews/questions/lesson/closures', 'learn', false],
  ['/#/interviews/news-feed', 'learn', false],
  ['/#/learn', 'learn', false],
  ['/#/lessons', 'learn', false],
  ['/lessons/closures', 'learn', false],
  ['/#/lessons/track/java', 'learn', false],
  ['/#/dsa', 'learn', false],
  ['/#/problems', 'learn', false],
  ['/#/problems/mailing-batches', 'learn', true],
  ['/#/progress', 'progress', false],
])('%s belongs to %s, workspace: %s', (address, section, isWorkspace) => {
  expect(placeOf(address)).toEqual({ section, isWorkspace });
});

it.each([
  ['/#/bug-hunt', 'map'],
  ['/#/admin', 'list'],
  ['/#/bugs?q=cart', 'list'],
  ['/#/incidents', 'list'],
  ['/#/reviews', 'list'],
  ['/#/learn', 'list'],
  ['/lessons/closures', 'article'],
  ['/#/lessons/track/java', 'article'],
  ['/#/dsa', 'article'],
  ['/#/interviews', 'list'],
  ['/#/interviews/questions/lesson/closures', 'article'],
  ['/#/interviews/news-feed', 'article'],
  ['/#/privacy', 'article'],
  ['/#/account', 'article'],
  ['/#/feedback/bug-hunt/pagination-gap', 'article'],
  ['/#/problems/mailing-batches', 'workspace'],
  ['/#/incidents/charged-twice', 'workspace'],
  ['/#/reviews/renew-a-loan', 'workspace'],
])('%s loads as a %s', (address, shape) => {
  expect(shapeOf(address)).toBe(shape);
});
