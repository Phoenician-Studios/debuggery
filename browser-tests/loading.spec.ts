import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { scripts, stylesAndFonts } from './takingOver.ts';

/** Opens a page and keeps back the scripts that fit, until the function it gives is called. */
async function openSlowly(page: Page, address: string, isLate: (file: string) => boolean) {
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(scripts, async (route) => {
    if (isLate(route.request().url())) await released;
    await route.continue();
  });
  await page.goto(address);
  await expect(page.locator('.skeleton').first()).toBeVisible();
  await stylesAndFonts(page);
  return release;
}

// Everything but the script that the site starts with.
const isPage = (file: string) => !/\/index-/.test(file);

/** The words of the heading and the link above it, and where they are. */
const top = (page: Page) =>
  page.locator('main :is(h1, .back-link:not(.list-nav *))').evaluateAll((elements) =>
    elements.map((element) => {
      const words = document.createRange();
      words.selectNodeContents(element);
      const { x, y, width, height } = words.getBoundingClientRect();
      return [element.textContent, ...[x, y, width, height].map(Math.round)].join(' ');
    }),
  );

const pages: [address: string, heading: string][] = [
  ['/#/bugs', 'Bug Hunt'],
  ['/#/incidents', 'Incidents'],
  ['/#/reviews', 'Code review'],
  ['/#/labs', 'System design labs'],
  ['/#/learn', 'Learn'],
  ['/#/problems', 'Problems'],
  ['/#/interviews', 'Interview practice'],
  ['/#/progress', 'Progress'],
  ['/#/profile', 'Profile'],
  ['/#/settings', 'Settings'],
  ['/#/privacy', 'Privacy'],
  ['/#/bug-hunt/products-nobody-could-find', 'The products nobody could find'],
];

for (const [address, heading] of pages) {
  test(`${address} has its heading in place before the rest arrives`, async ({ page }) => {
    const release = await openSlowly(page, address, isPage);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expectNoSidewaysScroll(page);
    await expectNoAxeViolations(page);
    const early = await top(page);
    release();
    await expect(page.locator('.skeleton')).toHaveCount(0);
    expect(await top(page)).toEqual(early);
  });
}

test('a bug has its title and the way to others while its code downloads', async ({ page }) => {
  const release = await openSlowly(page, '/#/bug-hunt/products-nobody-could-find', (file) =>
    file.includes('/pagination-gap-'),
  );
  await expect(page.getByRole('link', { name: 'Next: ' })).toBeVisible();
  await expectNoAxeViolations(page);
  const early = await top(page);
  release();
  await expect(page.getByText('Which line has the bug?')).toBeVisible();
  expect(await top(page)).toEqual(early);
});

test('a page whose styles come too late for the fade works, without an error', async ({ page }) => {
  await page.goto('/paths/on-call');
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/assets/*.css', async (route) => {
    await released;
    await route.continue();
  });
  // Chrome waits a few seconds before it gives up, and says so with this event.
  await page.addInitScript(() =>
    addEventListener('unhandledrejection', () => document.documentElement.classList.add('gave-up')),
  );
  await page.getByRole('link', { name: /^Start with Reproducing a bug/ }).click();
  await expect(page.locator('html.gave-up')).toBeAttached();
  release();
  await page.getByRole('button', { name: 'Mark as read' }).click();
  await expect(page.getByText('You’ve read this one.')).toBeVisible();
});
