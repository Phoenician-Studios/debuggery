import { describe, expect, it } from 'vitest';
import { trackIds } from '../lessons/tracks.ts';
import {
  blueprintHref,
  learnHref,
  lessonHref,
  parsePracticeRoute,
  problemHref,
  problemsHref,
  trackHref,
} from './practiceRoute.ts';

describe('parsePracticeRoute', () => {
  it.each([
    [problemsHref, { screen: 'problems' }],
    [problemHref('two-things'), { screen: 'problem', problemId: 'two-things' }],
    [blueprintHref('ticket-sale'), { screen: 'blueprint', blueprintId: 'ticket-sale' }],
    ['#/blueprints', null],
    [learnHref, { screen: 'learn' }],
    ['#/lessons', { screen: 'learn' }],
    [lessonHref('sorting'), { screen: 'lesson', lessonId: 'sorting' }],
    [trackHref('java'), { screen: 'track', track: 'java' }],
    ['#/lessons/track/cobol', null],
    ['#/', null],
    ['#/bug-hunt/problems', null],
    ['#/problems/Not Valid', null],
  ])('reads %s', (hash, route) => {
    expect(parsePracticeRoute(hash)).toEqual(route);
  });

  it.each(trackIds)("reads the %s track's own address", (track) => {
    expect(parsePracticeRoute(trackHref(track))).toEqual({ screen: 'track', track });
  });
});
