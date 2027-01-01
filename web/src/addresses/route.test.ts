import { expect, it } from 'vitest';
import { returnAddressSchema } from '../../../shared/returnAddress.ts';
import { addressOf, movedTo, routeAt, type PageRoute } from './route.ts';

/** Every kind of page, at the address we link to. */
const pages: [address: string, route: PageRoute][] = [
  ['/#/', { screen: 'home' }],
  ['/#/bug-hunt', { screen: 'map' }],
  ['/#/galaxy/java', { screen: 'map', galaxyId: 'java' }],
  ['/#/bugs', { screen: 'list' }],
  ['/#/bug-hunt/every-other-coupon', { screen: 'level', levelId: 'coupon-regex-global' }],
  ['/#/bug-hunt/welcome-again', { screen: 'level', levelId: 'welcome-again' }],
  ['/#/admin', { screen: 'admin' }],
  ['/#/admin/accounts', { screen: 'admin-accounts' }],
  ['/#/admin/accounts/42', { screen: 'admin-account', accountId: '42' }],
  // The id of somebody who signed in with Google.
  ['/#/admin/accounts/-7', { screen: 'admin-account', accountId: '-7' }],
  ['/#/admin/feedback', { screen: 'admin-feedback' }],
  ['/#/incidents', { screen: 'incidents' }],
  ['/incidents/charged-twice', { screen: 'incident', incidentId: 'charged-twice' }],
  ['/#/reviews', { screen: 'reviews' }],
  ['/reviews/renew-a-loan', { screen: 'review', reviewId: 'renew-a-loan' }],
  ['/#/labs', { screen: 'labs' }],
  ['/labs/ticket-sale', { screen: 'blueprint', blueprintId: 'ticket-sale' }],
  ['/#/problems', { screen: 'problems' }],
  ['/problems/two-things', { screen: 'problem', problemId: 'two-things' }],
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
  ['/#/learn', { screen: 'learn' }],
  ['/#/lessons/track/java', { screen: 'track', track: 'java' }],
  ['/#/lessons/track/math/chance', { screen: 'track', track: 'math', stage: 'chance' }],
  ['/lessons/java-arrays', { screen: 'lesson', lessonId: 'java-arrays' }],
  ['/lessons/coupling#python', { screen: 'lesson', lessonId: 'coupling', language: 'python' }],
  ['/paths/on-call', { screen: 'path', pathId: 'on-call' }],
  ['/#/dsa', { screen: 'topics', subject: 'dsa' }],
  ['/#/big-o/java', { screen: 'topics', subject: 'big-o', language: 'java' }],
  ['/dsa/hash-map', { screen: 'topic', subject: 'dsa', topicId: 'hash-map' }],
  [
    '/big-o/memory#python',
    { screen: 'topic', subject: 'big-o', topicId: 'memory', language: 'python' },
  ],
  ['/#/continue', { screen: 'continue' }],
  ['/#/progress', { screen: 'progress' }],
  ['/#/profile', { screen: 'profile' }],
  ['/#/settings', { screen: 'settings' }],
  ['/#/privacy', { screen: 'privacy' }],
  ['/#/feedback', { screen: 'feedback', page: null }],
  ['/#/feedback/bug-hunt/pagination-gap', { screen: 'feedback', page: '/bug-hunt/pagination-gap' }],
];

it.each(pages)('finds the page at %s', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});

it.each(pages)('links to %s', (address, route) => {
  expect(addressOf(route)).toBe(address);
});

it.each(pages)('can come back to %s after signing in', (address) => {
  expect(returnAddressSchema.safeParse(address).data).toBe(address);
});

it.each([
  ['/', { screen: 'home' }],
  ['/#/bugs?language=java', { screen: 'list' }],
  ['/#/bug-hunt/coupon-regex-global', { screen: 'level', levelId: 'coupon-regex-global' }],
  ['/#/lessons', { screen: 'learn' }],
  ['/#/paths', { screen: 'learn' }],
  ['/#/account', { screen: 'profile' }],
  ['/#/lessons/java-arrays', { screen: 'lesson', lessonId: 'java-arrays' }],
  ['/#/incidents/charged-twice', { screen: 'incident', incidentId: 'charged-twice' }],
  ['/#/reviews/renew-a-loan', { screen: 'review', reviewId: 'renew-a-loan' }],
  ['/#/blueprints/ticket-sale', { screen: 'blueprint', blueprintId: 'ticket-sale' }],
  ['/#/problems/two-things', { screen: 'problem', problemId: 'two-things' }],
  ['/#/dsa/hash-map', { screen: 'topic', subject: 'dsa', topicId: 'hash-map' }],
  [
    '/#/big-o/memory/python',
    { screen: 'topic', subject: 'big-o', topicId: 'memory', language: 'python' },
  ],
])('finds the same page at %s too', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});

it.each([
  ['/#/bug-hunt/coupon-regex-global', '/#/bug-hunt/every-other-coupon'],
  ['/#/lessons/java-arrays', '/lessons/java-arrays'],
  ['/#/incidents/charged-twice', '/incidents/charged-twice'],
  ['/#/reviews/renew-a-loan', '/reviews/renew-a-loan'],
  ['/#/blueprints/ticket-sale', '/labs/ticket-sale'],
  ['/#/problems/two-things', '/problems/two-things'],
  ['/#/dsa/hash-map', '/dsa/hash-map'],
  ['/#/big-o/memory/python', '/big-o/memory#python'],
])('sends %s on to %s, where the page is now', (address, now) => {
  expect(movedTo(address)).toBe(now);
});

const plainAddresses = pages
  .map(([address]) => address)
  .filter((address) => !address.includes('#'));

// Feedback names a page without the `#`, so its way back can't tell a plain address from another.
it.each(plainAddresses)('leads to %s from the same address behind the #', (address) => {
  expect(movedTo(`/#${address}`)).toBe(address);
});

it.each([
  ...pages.map(([address]) => address),
  '/',
  '/#/lessons',
  '/#/account',
  '/#/bug-hunt/no-such-bug',
  '/#/nowhere',
])('stays at %s', (address) => {
  expect(movedTo(address)).toBeNull();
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
  '/dsa/hash-map/java',
  '/dsa',
  '/paths',
  '/lessons/track/java',
  '/problems',
  '/problems/two-things/solution',
  '//elsewhere.example',
])('leads nowhere from %s', (address) => {
  expect(routeAt(address)).toEqual({ screen: 'lost' });
});

it.each([
  ['/#/dsa/hash-map/cobol', { screen: 'topic', subject: 'dsa', topicId: 'hash-map' }],
  ['/dsa/hash-map#main', { screen: 'topic', subject: 'dsa', topicId: 'hash-map' }],
  ['/#/feedback/<script>', { screen: 'feedback', page: null }],
])('leaves out the part of %s that means nothing', (address, route) => {
  expect(routeAt(address)).toEqual(route);
});
