import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { privacyHref, profileHref, settingsHref, supportHref } from './hrefs.ts';
import { routeAt } from './route.ts';
import { allSections } from '../menu/sections.ts';

/** Where each plain address leads, such as `/problems` to `/#/problems`. */
const redirects = new Map(
  readFileSync('web/public/_redirects', 'utf8')
    .split('\n')
    .filter((line) => line.startsWith('/') && !line.startsWith('/:'))
    .map((line) => line.split(/\s+/) as [from: string, to: string]),
);

const isPage = (address: string) => routeAt(address).screen !== 'lost';

it.each([...redirects])('%s leads to a page that exists, %s', (_, to) => {
  expect(isPage(to)).toBe(true);
});

it.each(allSections)('$name has one, because it’s in the menu', ({ href }) => {
  expect(redirects.get(href.replace('/#', ''))).toBe(href);
});

it.each([privacyHref, profileHref, settingsHref, supportHref()])(
  '%s has one, though it isn’t in the menu',
  (href) => {
    expect(redirects.get(href.replace('/#', ''))).toBe(href);
  },
);

it('leads from where the Account page was to the profile', () => {
  expect(redirects.get('/account')).toBe(profileHref);
});

it('notices an address that leads nowhere', () => {
  expect(isPage('/#/nowhere')).toBe(false);
});
