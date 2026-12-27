import { expect, it } from 'vitest';
import { returnAddressSchema } from './returnAddress.ts';

it.each([
  '/',
  '/lessons/java-arrays',
  '/lessons/coupling#java',
  '/problems/connect-once',
  '/incidents/charged-twice',
  '/reviews/renew-a-loan',
  '/labs/ticket-sale',
  '/dsa/hash-map',
  '/big-o/memory#python',
  '/#/',
  '/#/progress',
  '/#/bug-hunt/pagination-gap',
  '/#/bugs?language=java&difficulty=easy',
  '/#/bugs?q=race+condition+%26+more',
  '/#/bugs?q=Promise.all',
  '/#/bugs?q=SELECT+*',
])('comes back to %s', (address) => {
  expect(returnAddressSchema.safeParse(address).data).toBe(address);
});

it.each([
  ['another site', 'https://elsewhere.example/'],
  ['another site, without its protocol', '//elsewhere.example'],
  ['another site, behind a backslash', '/\\elsewhere.example'],
  ['another site that starts like this one', 'https://debuggery.io.elsewhere.example'],
  ['another site, behind an encoded slash', '/%2Felsewhere.example'],
  ['the API', '/api/sign-out'],
  ['the API, by way of a lesson', '/lessons/../api/sign-out'],
  ['the API, by way of a topic', '/dsa/hash-map/../../api/sign-out'],
  ['the API, by way of a Problem', '/problems/../api/sign-out'],
  ['a page we don’t have', '/elsewhere/hash-map'],
  ['more than a language after a topic', '/dsa/hash-map#java&next=//elsewhere.example'],
  ['more than a language after a lesson', '/lessons/coupling#java&next=//elsewhere.example'],
  ['a second header, behind a language', '/dsa/hash-map#java\r\nSet-Cookie: a=b'],
  ['a script', 'javascript:alert(1)'],
  ['a second header', '/#/progress\r\nSet-Cookie: a=b'],
  ['a second cookie', '/#/progress; Path=/api'],
  ['more than a cookie should carry', `/#/${'a'.repeat(300)}`],
  ['nothing', ''],
])('refuses %s', (_, address) => {
  expect(returnAddressSchema.safeParse(address).success).toBe(false);
});
