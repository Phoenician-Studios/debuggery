import { describe, expect, it } from 'vitest';
import { parseDsaRoute, topicHref, topicsHref } from './dsaRoute.ts';

describe('parseDsaRoute', () => {
  it.each([
    [topicsHref, { screen: 'topics' }],
    [topicHref('hash-map'), { screen: 'topic', topicId: 'hash-map' }],
    [topicHref('hash-map', 'java'), { screen: 'topic', topicId: 'hash-map', language: 'java' }],
    ['#/dsa/hash-map/cobol', { screen: 'topic', topicId: 'hash-map' }],
    ['#/', null],
    ['#/lessons', null],
    ['#/dsa/hash-map/java/more', null],
  ])('reads %s', (hash, route) => {
    expect(parseDsaRoute(hash)).toEqual(route);
  });
});
