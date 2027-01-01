import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { holdScripts, layout, stylesAndFonts } from './takingOver.ts';

/** The local API has no way to sign in, so it lets everybody play. This makes it ask for an account. */
async function askForAnAccount(page: Page) {
  await page.route('/api/session', (route) =>
    route.fulfill({
      json: { signInWith: ['github', 'google'], needsAccount: true, player: null },
    }),
  );
}

for (const { kind, address, toRead } of [
  {
    kind: 'a bug',
    address: '/#/bug-hunt/products-nobody-could-find',
    toRead: 'Bug report',
  },
  {
    kind: 'an incident',
    address: '/incidents/charged-twice',
    toRead: 'A customer gets charged twice',
  },
  { kind: 'a problem', address: '/problems/connect-once', toRead: 'Do the setup only once' },
  { kind: 'a lab', address: '/labs/ticket-sale', toRead: 'Sell 1,500 tickets to 20,000 people' },
]) {
  test(`shows a visitor what ${kind} is about, and how to sign in to play it`, async ({ page }) => {
    await askForAnAccount(page);
    await page.goto(address);
    const panel = page.getByRole('region', { name: 'Sign in to play' });
    await expect(panel.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
    await expect(page.getByRole('heading', { name: toRead })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Run/ })).toHaveCount(0);
    await expectNoSidewaysScroll(page);
    await expectNoAxeViolations(page);

    // There's nobody to ask on this server, so it says that it didn't work.
    await panel.getByRole('button', { name: 'Continue with GitHub' }).click();
    await expect(page.getByText(/^Signing in didn’t work\./)).toBeVisible();
    await expect(page).toHaveURL(address);
  });
}

/** What changes for a visitor, in the same room: the note under the code and the button. */
const whatRunningTakes = /^(The editor is still|With an account|Run it|Sign in to run it)/;

for (const width of [320, 1280]) {
  test(`keeps a lesson as it was for a visitor, ${width} px wide`, async ({ page }) => {
    await askForAnAccount(page);
    await page.setViewportSize({ width, height: 800 });
    const release = await holdScripts(page);
    await page.goto('/lessons/arrays', { waitUntil: 'commit' });
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await stylesAndFonts(page);
    const parts = async () => (await layout(page)).filter((part) => !whatRunningTakes.test(part));
    const before = await parts();

    release();
    const signIn = page.getByRole('button', { name: 'Sign in to run it' });
    await expect(signIn.first()).toBeVisible();
    expect(await parts()).toEqual(before);
    await expectNoAxeViolations(page);
  });
}

test('leads a visitor back to what they were doing, by way of signing in', async ({ page }) => {
  await askForAnAccount(page);
  await page.goto('/incidents/charged-twice');
  await page.waitForFunction(() => localStorage.getItem('debuggery.last-opened') !== null);
  await page.goto('/');
  await page.getByRole('link', { name: 'Continue where you left off' }).click();

  const card = page.getByRole('region', { name: 'A customer gets charged twice' });
  const github = card.getByRole('button', { name: 'Continue with GitHub' });
  await expect(github).toBeInViewport({ ratio: 1 });
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  // There's nobody to ask on this server, so it says that it didn't work, at the incident.
  await github.click();
  await expect(page.getByText(/^Signing in didn’t work\./)).toBeVisible();
  await expect(page).toHaveURL('/incidents/charged-twice');
});
