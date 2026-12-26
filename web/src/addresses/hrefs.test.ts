import { expect, it } from 'vitest';
import { trackIds } from '../lessons/trackIds.ts';
import { feedbackHref, supportHref, topicHref, topicsHref, trackHref } from './hrefs.ts';
import { routeAt } from './route.ts';

it('links to a topic in the subject its kind belongs to', () => {
  expect(topicHref({ id: 'sorting', kind: 'algorithm' }, 'java')).toBe('/dsa/sorting#java');
  expect(topicHref({ id: 'hash-map', kind: 'structure' })).toBe('/dsa/hash-map');
  expect(topicHref({ id: 'memory', kind: 'cost' })).toBe('/big-o/memory');
  expect(topicsHref('big-o', 'python')).toBe('/#/big-o/python');
});

it.each(trackIds)('links to the %s track', (track) => {
  expect(routeAt(trackHref(track))).toEqual({ screen: 'track', track });
});

it.each([
  ['/#/bug-hunt/pagination-gap', '/#/feedback/bug-hunt/pagination-gap'],
  ['/#/bugs?search=my-secret', '/#/feedback/bugs'],
  ['/dsa/hash-map#java', '/#/feedback/dsa/hash-map'],
  ['', '/#/feedback'],
  ['/#/', '/#/feedback'],
  ['/#/<script>', '/#/feedback'],
  ['/#/feedback', '/#/feedback'],
  ['/#/feedback/learn', '/#/feedback/learn'],
  ['/#/support', '/#/feedback'],
  ['/#/support/learn/java', '/#/feedback/learn/java'],
])('from %s the feedback form is at %s', (from, href) => {
  expect(feedbackHref(from)).toBe(href);
});

it.each([
  ['/#/privacy', '/#/support/privacy'],
  ['/#/feedback/learn/java', '/#/support/learn/java'],
  ['/#/feedback', '/#/support'],
  ['/#/support/learn/java', '/#/support/learn/java'],
])('from %s the support form is at %s', (from, href) => {
  expect(supportHref(from)).toBe(href);
});
