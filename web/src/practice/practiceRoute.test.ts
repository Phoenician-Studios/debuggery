import { describe, expect, it } from 'vitest';
import { trackIds } from '../lessons/tracks.ts';
import {
  blueprintHref,
  learnHref,
  lessonHref,
  parsePracticeRoute,
  problemHref,
  problemsHref,
  questionHref,
  trackHref,
} from './practiceRoute.ts';

describe('parsePracticeRoute', () => {
  it.each([
    [problemsHref, { screen: 'problems' }],
    [problemHref('two-things'), { screen: 'problem', problemId: 'two-things' }],
    [blueprintHref('ticket-sale'), { screen: 'blueprint', blueprintId: 'ticket-sale' }],
    ['/#/interviews/news-feed', { screen: 'interview', interviewId: 'news-feed' }],
    ['/#/interviews', { screen: 'interview-practice' }],
    ['/#/interviews/plan', { screen: 'interview-plan' }],
    [
      '/#/interviews/plan/lesson/closures',
      { screen: 'question', questionId: 'lesson/closures', isInPlan: true },
    ],
    [questionHref('lesson/closures'), { screen: 'question', questionId: 'lesson/closures' }],
    ['/#/interviews/questions/video/closures', null],
    ['/#/blueprints', null],
    [learnHref, { screen: 'learn' }],
    ['/#/lessons', { screen: 'learn' }],
    [lessonHref('sorting'), { screen: 'lesson', lessonId: 'sorting' }],
    [lessonHref('java-arrays'), { screen: 'lesson', lessonId: 'java-arrays' }],
    ['/#/lessons/java-arrays', { screen: 'lesson', lessonId: 'java-arrays' }],
    ['/lessons/track/java', null],
    [trackHref('java'), { screen: 'track', track: 'java' }],
    [trackHref('math', 'chance'), { screen: 'track', track: 'math', stage: 'chance' }],
    ['/#/lessons/track/cobol', null],
    ['/#/lessons/track/cobol/chance', null],
    ['/#/', null],
    ['/#/bug-hunt/problems', null],
    ['/#/problems/Not Valid', null],
  ])('reads %s', (address, route) => {
    expect(parsePracticeRoute(address)).toEqual(route);
  });

  it('gives a lesson its real address once the build writes it a page', () => {
    expect(lessonHref('java-arrays')).toBe('/lessons/java-arrays');
    expect(lessonHref('sorting')).toBe('/#/lessons/sorting');
  });

  it.each(trackIds)("reads the %s track's own address", (track) => {
    expect(parsePracticeRoute(trackHref(track))).toEqual({ screen: 'track', track });
  });
});
