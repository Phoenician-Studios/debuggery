import { expect, it } from 'vitest';
import { routeAt } from './route.ts';

it.each([
  ['/', { screen: 'home' }],
  ['/#/', { screen: 'home' }],
  ['/#/bug-hunt', { screen: 'map' }],
  ['/#/galaxy/java', { screen: 'map', galaxyId: 'java' }],
  ['/#/bugs', { screen: 'list' }],
  ['/#/bugs?language=java', { screen: 'list' }],
  ['/#/bug-hunt/pagination-gap', { screen: 'level', levelId: 'pagination-gap' }],
  ['/#/admin', { screen: 'admin' }],
])('finds Bug Hunt’s own pages: %s', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});

it.each([
  ['/#/incidents', { screen: 'incidents' }],
  ['/#/incidents/charged-twice', { screen: 'incident', incidentId: 'charged-twice' }],
  ['/#/reviews', { screen: 'reviews' }],
  ['/#/reviews/renew-a-loan', { screen: 'review', reviewId: 'renew-a-loan' }],
  ['/#/labs', { screen: 'labs' }],
  ['/#/blueprints/ticket-sale', { screen: 'blueprint', blueprintId: 'ticket-sale' }],
  ['/#/problems', { screen: 'problems' }],
  ['/#/problems/two-things', { screen: 'problem', problemId: 'two-things' }],
  ['/#/interviews', { screen: 'interview-practice' }],
  ['/#/interviews/news-feed', { screen: 'interview', interviewId: 'news-feed' }],
  ['/#/interviews/plan', { screen: 'interview-plan' }],
  [
    '/#/interviews/plan/topic/sorting',
    { screen: 'question', questionId: 'topic/sorting', isInPlan: true },
  ],
  [
    '/#/interviews/questions/lesson/closures',
    { screen: 'question', questionId: 'lesson/closures' },
  ],
])('finds what there is to practise: %s', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});

it.each([
  ['/#/learn', { screen: 'learn' }],
  ['/#/lessons/track/java', { screen: 'track', track: 'java' }],
  ['/#/lessons/track/math/chance', { screen: 'track', track: 'math', stage: 'chance' }],
  ['/lessons/java-arrays', { screen: 'lesson', lessonId: 'java-arrays' }],
  ['/#/dsa', { screen: 'topics', subject: 'dsa' }],
  ['/#/big-o/java', { screen: 'topics', subject: 'big-o', language: 'java' }],
  ['/#/dsa/hash-map', { screen: 'topic', subject: 'dsa', topicId: 'hash-map' }],
  [
    '/#/big-o/memory/python',
    { screen: 'topic', subject: 'big-o', topicId: 'memory', language: 'python' },
  ],
])('finds what there is to read: %s', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});

it.each([
  ['/#/progress', { screen: 'progress' }],
  ['/#/account', { screen: 'account' }],
  ['/#/privacy', { screen: 'privacy' }],
  ['/#/feedback', { screen: 'feedback', page: null }],
  ['/#/feedback/bug-hunt/pagination-gap', { screen: 'feedback', page: '/bug-hunt/pagination-gap' }],
])('finds the pages about the site and its visitor: %s', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});

it.each([
  ['/#/lessons', { screen: 'learn' }],
  ['/#/lessons/java-arrays', { screen: 'lesson', lessonId: 'java-arrays' }],
])('still finds a page at the address it used to have: %s', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});

it.each([
  '/#/somewhere-else',
  '/#/bug-hunt/Not Valid',
  '/#/bug-hunt/pagination-gap/more',
  '/#/bug-hunt?language=java',
  '/#/galaxy',
  '/#/blueprints',
  '/#/problems/<script>',
  '/#/interviews/questions/video/closures',
  '/#/lessons/track/cobol',
  '/#/lessons/track/cobol/chance',
  '/#/dsa/hash-map/java/more',
  '/#/feedbacks',
  '/lessons/track/java',
  '/problems/two-things',
  '//elsewhere.example',
])('leads nowhere from %s', (address) => {
  expect(routeAt(address)).toEqual({ screen: 'lost' });
});

it.each([
  ['/#/dsa/hash-map/cobol', { screen: 'topic', subject: 'dsa', topicId: 'hash-map' }],
  ['/#/feedback/<script>', { screen: 'feedback', page: null }],
])('leaves out the part of %s that means nothing', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});
