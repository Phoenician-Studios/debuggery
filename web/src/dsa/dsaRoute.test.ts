import { describe, expect, it } from 'vitest';
import { parseDsaRoute, topicHref, topicsHref } from './dsaRoute.ts';

describe('parseDsaRoute', () => {
  it.each([
    [topicsHref('dsa'), { screen: 'topics', subject: 'dsa' }],
    [topicsHref('dsa', 'java'), { screen: 'topics', subject: 'dsa', language: 'java' }],
    [topicsHref('big-o'), { screen: 'topics', subject: 'big-o' }],
    [
      topicHref({ id: 'hash-map', kind: 'structure' }),
      { screen: 'topic', subject: 'dsa', topicId: 'hash-map' },
    ],
    [
      topicHref({ id: 'sorting', kind: 'algorithm' }, 'java'),
      { screen: 'topic', subject: 'dsa', topicId: 'sorting', language: 'java' },
    ],
    [
      topicHref({ id: 'memory', kind: 'cost' }, 'python'),
      { screen: 'topic', subject: 'big-o', topicId: 'memory', language: 'python' },
    ],
    ['/#/dsa/hash-map/cobol', { screen: 'topic', subject: 'dsa', topicId: 'hash-map' }],
    ['/#/', null],
    ['/#/lessons', null],
    ['/#/dsa/hash-map/java/more', null],
  ])('reads %s', (address, route) => {
    expect(parseDsaRoute(address)).toEqual(route);
  });
});
