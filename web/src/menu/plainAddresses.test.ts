import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { privacyHref } from '../bug-hunt/useHashRoute.ts';
import { parseFeedbackRoute } from '../visitor-feedback/feedbackRoute.ts';
import { accountHref, placeOf, sections } from './places.ts';

/** Where each plain address leads, such as `/problems` to `/#/problems`. */
const redirects = new Map(
  readFileSync('web/public/_redirects', 'utf8')
    .split('\n')
    .filter((line) => line.startsWith('/') && !line.startsWith('/:'))
    .map((line) => line.split(/\s+/) as [from: string, to: string]),
);

const isPage = (address: string) =>
  placeOf(address).section !== null ||
  address === accountHref ||
  address === privacyHref ||
  parseFeedbackRoute(address) !== null;

it.each([...redirects])('%s leads to a page that exists, %s', (_, to) => {
  expect(isPage(to)).toBe(true);
});

it.each(sections)('$name has one, because it’s in the menu', ({ href }) => {
  expect(redirects.get(href.replace('/#', ''))).toBe(href);
});

it.each([accountHref, privacyHref])('%s has one, though it isn’t in the menu', (href) => {
  expect(redirects.get(href.replace('/#', ''))).toBe(href);
});

it('notices an address that leads nowhere', () => {
  expect(isPage('/#/nowhere')).toBe(false);
});
