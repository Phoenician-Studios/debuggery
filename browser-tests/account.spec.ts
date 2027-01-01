import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { readRecording } from './levels.ts';
import {
  addPlayer,
  type LocalDatabase,
  openLocalDatabase,
  removePlayer,
  rowsAbout,
  savedProblems,
  savedScores,
  signIn,
} from './localPlayers.ts';
import {
  expectNoAxeViolations,
  expectNoSidewaysScroll,
  keepMapStill,
  test as siteTest,
} from './site.ts';
import { closedValues } from './values.ts';

interface Fixtures {
  db: LocalDatabase;
  /** The GitHub id of a made-up player that no other test has. */
  playerId: number;
  /** The same site in another browser, with the player signed in. */
  otherPage: Page;
}

const test = siteTest.extend<Fixtures>({
  db: async ({ baseURL }, provide) => provide(await openLocalDatabase(baseURL ?? '')),
  playerId: async ({ db }, provide) => {
    const id = randomInt(1_000_000_000, 2_000_000_000);
    await addPlayer(db, id);
    await provide(id);
    await removePlayer(db, id);
  },
  otherPage: async ({ browser, baseURL, db, playerId }, provide) => {
    const context = await browser.newContext({ ...(baseURL && { baseURL }) });
    await signIn(context, db, playerId);
    await provide(await context.newPage());
    await context.close();
  },
});

test.skip(Boolean(process.env['SITE_URL']), 'Made-up players only go in a local database');

const level = readRecording('free-shipping-zero');
const otherLevel = readRecording('pagination-gap');

/** Solves a Level for a score. Each Probe opened on the way costs ten points. */
async function solve(page: Page, { id, fault, fixes }: typeof level, probes = 0): Promise<void> {
  await page.goto(`/#/bug-hunt/${id}`);
  // A new player practices the first one, so choose a score for them.
  await page.evaluate(() => localStorage.setItem('debuggery.bug-hunt.scored', 'yes'));
  await page.reload();
  for (let opened = 0; opened < probes; opened += 1) {
    await (await closedValues(page)).first().click();
  }
  await page.getByRole('button', { name: new RegExp(`^Line ${fault.line}:`) }).click();
  await page.getByRole('button', { name: `Line ${fault.line} is the problem` }).click();
  await page
    .getByRole('button', { name: fixes.find(({ correct }) => correct)?.summary ?? '' })
    .click();
  await expect(page.getByRole('heading', { name: 'Solved' })).toBeVisible();
}

async function expectSolved(page: Page, count: number): Promise<void> {
  await page.goto('/#/progress');
  await expect(page.getByText(new RegExp(`^${count} of \\d+ solved$`)).first()).toBeVisible();
}

test('saves a solve and shows it in another browser', async ({ page, otherPage, db, playerId }) => {
  await signIn(page.context(), db, playerId);
  await solve(page, level);
  await expect.poll(() => savedScores(db, playerId)).toEqual({ [level.id]: 100 });
  await page.goto('/#/progress');
  await expect(page.getByText('Your progress is saved.')).toBeVisible();

  await expectSolved(otherPage, 1);
});

test('keeps what was solved before signing in', async ({ page, db, playerId }) => {
  await solve(page, level, 1);
  await signIn(page.context(), db, playerId);
  await page.reload();
  await expect.poll(() => savedScores(db, playerId)).toEqual({ [level.id]: 90 });
  await expectSolved(page, 1);
});

test('keeps the better score, whichever browser it comes from', async ({
  page,
  otherPage,
  db,
  playerId,
}) => {
  await signIn(page.context(), db, playerId);
  await solve(page, level, 1);
  await expect.poll(() => savedScores(db, playerId)).toEqual({ [level.id]: 90 });

  await solve(otherPage, level);
  await expect.poll(() => savedScores(db, playerId)).toEqual({ [level.id]: 100 });

  // The other Level shows when this browser's lower score has been sent as well.
  await solve(page, otherLevel);
  await expect
    .poll(() => savedScores(db, playerId))
    .toEqual({ [level.id]: 100, [otherLevel.id]: 100 });
});

test('saves a solved Problem', async ({ page, otherPage, db, playerId }) => {
  await signIn(page.context(), db, playerId);
  await page.goto('/problems/connect-once');
  // `fill` can leave the starting code in place on a slow machine.
  await page.getByRole('textbox', { name: 'Your code' }).press('ControlOrMeta+a');
  await page.keyboard.insertText(
    readFileSync(new URL('../problems/connect-once/solution.ts', import.meta.url), 'utf8'),
  );
  await page.getByRole('button', { name: /^Run/ }).click();
  await expect.poll(() => savedProblems(db, playerId)).toEqual(['connect-once']);

  await expectSolved(otherPage, 1);
});

test('clears a reset from the account and from the other browser', async ({
  page,
  otherPage,
  db,
  playerId,
}) => {
  await signIn(page.context(), db, playerId);
  await solve(page, level);
  await expect.poll(() => savedScores(db, playerId)).toEqual({ [level.id]: 100 });
  await expectSolved(otherPage, 1);

  await keepMapStill(page);
  await page.goto('/#/bug-hunt');
  await page.getByRole('button', { name: 'Reset my progress' }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: /^Reset/ })
    .click();
  await expect.poll(() => savedScores(db, playerId)).toEqual({});

  await otherPage.reload();
  await expect(otherPage.getByText(/^0 of \d+ solved$/)).toBeVisible();
  expect(await savedScores(db, playerId)).toEqual({});
});

test('deletes the account, and leaves the progress in the browser', async ({
  page,
  db,
  playerId,
}) => {
  await signIn(page.context(), db, playerId);
  await solve(page, level);
  await expect.poll(() => savedScores(db, playerId)).toEqual({ [level.id]: 100 });

  await page.goto('/#/privacy');
  await page.getByRole('article').getByRole('link', { name: 'Settings' }).click();
  await expect(page.getByRole('heading', { name: 'Your account' })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  const message = page.getByText(/^Your account is deleted\./);
  await expect(message).toBeFocused();
  await expect(message).toBeInViewport();
  expect(await rowsAbout(db, playerId)).toBe(0);

  await expectSolved(page, 1);
  await expect(page.getByRole('button', { name: /^Signed in as/ })).toHaveCount(0);
});

test('shows a solve on the profile in another browser', async ({
  page,
  otherPage,
  db,
  playerId,
}) => {
  await signIn(page.context(), db, playerId);
  await page.goto('/#/profile');
  await expect(page.getByRole('heading', { name: 'What there is to do' })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
  await solve(page, level);
  await expect.poll(() => savedScores(db, playerId)).toEqual({ [level.id]: 100 });

  await otherPage.goto('/#/profile');
  await expect(otherPage.getByText(/^1 of \d+ solved$/)).toBeVisible();
  await expectNoSidewaysScroll(otherPage);
  await expectNoAxeViolations(otherPage);
});

test('shows a chosen name and avatar in every browser', async ({
  page,
  otherPage,
  db,
  playerId,
}) => {
  const header = (browser: Page) =>
    browser.getByRole('banner').getByRole('button', { name: /^Signed in as/ });
  const longName = 'W'.repeat(30);
  await signIn(page.context(), db, playerId);
  await page.goto('/#/profile');
  await page.getByRole('button', { name: 'Choose a name and avatar' }).click();
  await page.getByRole('textbox', { name: 'Name' }).fill(longName);
  await page.getByRole('radio', { name: 'Rocket' }).check();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Your name and avatar are saved.')).toBeFocused();
  await expect(page.getByText('Your name and avatar are saved.')).toBeInViewport();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await otherPage.setViewportSize({ width: 320, height: 640 });
  await otherPage.goto('/lessons/java-arrays');
  await expect(header(otherPage)).toHaveAccessibleName(`Signed in as ${longName}`);
  await expect(header(otherPage)).toBeInViewport({ ratio: 1 });
  const avatar = header(otherPage).locator('img');
  await expect(avatar).toHaveAttribute('src', '/avatars/rocket.svg');
  expect(await avatar.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expectNoSidewaysScroll(otherPage);
});

test('knows who is signed in on a lesson’s own page', async ({ page, db, playerId }) => {
  await signIn(page.context(), db, playerId);
  await page.goto('/lessons/java-arrays');
  await expect(page.getByRole('button', { name: /^Signed in as/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mark as read' })).toBeVisible();
});

test('shows who is signed in while a bug is open', async ({ page, db, playerId }) => {
  await signIn(page.context(), db, playerId);
  await page.goto(`/#/bug-hunt/${level.id}`);
  await expect(page.getByRole('button', { name: /^Signed in as/ })).toBeInViewport();
  await expectNoSidewaysScroll(page);
});

test('greets a player from the menu under their name, with what they did in another browser', async ({
  page,
  otherPage,
  db,
  playerId,
}) => {
  await signIn(page.context(), db, playerId);
  await solve(page, level);
  await expect.poll(() => savedScores(db, playerId)).toEqual({ [level.id]: 100 });

  await otherPage.goto('/');
  const heading = otherPage.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('Think like an engineer.');
  const banner = otherPage.getByRole('banner');
  await banner.getByRole('button', { name: /^Signed in as/ }).click();
  await banner.getByRole('link', { name: 'Continue' }).click();
  await expect(heading).toHaveText(`Welcome back, test-player-${playerId}.`);
  await expect(heading).toBeFocused();
  await expect(otherPage.getByText('Next in Bug Hunt')).toBeInViewport();
  await expectNoSidewaysScroll(otherPage);
  await expectNoAxeViolations(otherPage);

  // Nothing is in this browser yet, so the greeting has to wait for the account.
  await otherPage.evaluate(() => localStorage.clear());
  await otherPage.reload();
  await expect(heading).toHaveText(`Welcome back, test-player-${playerId}.`);
});

test('signs out from the menu in the header, which works with the keyboard', async ({
  page,
  db,
  playerId,
}) => {
  await signIn(page.context(), db, playerId);
  await page.goto('/lessons/java-arrays');
  const banner = page.getByRole('banner');
  const opener = banner.getByRole('button', { name: `Signed in as test-player-${playerId}` });
  const signOut = banner.getByRole('button', { name: 'Sign out' });
  await expect(opener).toBeVisible();
  await expect(signOut).toBeHidden();

  await opener.press('Enter');
  await expect(signOut).toBeInViewport({ ratio: 1 });
  await expectNoAxeViolations(page);
  await page.keyboard.press('Escape');
  await expect(signOut).toBeHidden();
  await expect(opener).toBeFocused();

  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(banner.getByRole('link', { name: 'Continue' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(banner.getByRole('link', { name: 'Profile' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(banner.getByRole('link', { name: 'Progress' }).last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(banner.getByRole('link', { name: 'Settings' }).last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(signOut).toBeFocused();
  // A real click, because the header lets clicks through to the page under it.
  await signOut.click();

  await expect(banner.getByText(/^You’re signed out\./)).toBeFocused();
  await expect(opener).toHaveCount(0);
  await expectNoAxeViolations(page);
  const sessions = await db('SELECT COUNT(*) FROM sessions WHERE github_id = ?', playerId);
  expect(sessions).toEqual([[0]]);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Mark as read' })).toBeVisible();
  await expect(opener).toHaveCount(0);
});

test('signs out everywhere, and keeps the account', async ({ page, otherPage, db, playerId }) => {
  const signedInAs = { name: /^Signed in as/ };
  for (const browser of [page, otherPage]) {
    await signIn(browser.context(), db, playerId);
    await browser.goto('/#/settings');
    await expect(browser.getByRole('button', signedInAs)).toBeVisible();
  }
  await page.getByRole('button', { name: 'Sign out everywhere' }).click();
  await expect(page.getByText(/^You’re signed out everywhere\./)).toBeFocused();

  const session = otherPage.waitForResponse('/api/session');
  await otherPage.reload();
  expect(await (await session).json()).toMatchObject({ player: null });
  await expect(otherPage.getByRole('button', signedInAs)).toHaveCount(0);
  expect(await db('SELECT COUNT(*) FROM sessions WHERE github_id = ?', playerId)).toEqual([[0]]);
  expect(await db('SELECT COUNT(*) FROM players WHERE github_id = ?', playerId)).toEqual([[1]]);
});
