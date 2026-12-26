import { expect, type Page } from '@playwright/test';
import { accuse, readIncident } from './incidents.ts';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { holdScripts, layout, stylesAndFonts } from './takingOver.ts';

const selected = (page: Page) => page.evaluate(() => String(getSelection()));

const pages = [
  {
    kind: 'an incident',
    address: '/incidents/charged-twice',
    oldAddress: '/#/incidents/charged-twice',
    title: 'A customer gets charged twice',
    list: { address: '/#/incidents', name: 'All incidents' },
    statement: /they all say they only pressed Pay once/,
    toSelect: (page: Page) => page.getByText(/they all say they only pressed Pay once/),
    /** What stays where it is. The list of evidence makes room for the evidence. */
    fixed: '.workspace__brief',
    whenOpen: (page: Page) => page.getByRole('tab', { name: 'Logs' }),
    playSome: async (page: Page) => {
      await accuse(page, readIncident('charged-twice').fault);
      await page.getByLabel('What do you think is going on?').fill('Where I left off');
    },
    whatWasLeft: (page: Page) => page.getByText('Where I left off'),
    missing: 'There’s no incident called “nope”.',
  },
  {
    kind: 'a code review',
    address: '/reviews/renew-a-loan',
    oldAddress: '/#/reviews/renew-a-loan',
    title: 'Let members renew a loan online',
    list: { address: '/#/reviews', name: 'All code reviews' },
    statement: /lends drills and ladders/,
    toSelect: (page: Page) => page.locator('code').first(),
    fixed: '.workspace',
    whenOpen: (page: Page) => page.getByRole('button', { name: 'Approve' }),
    playSome: async (page: Page) => {
      await page.getByRole('button', { name: /const dueOn = addDays/ }).click();
      await page.getByLabel(/^What would you write/).fill('Where I left off');
      await page.getByRole('button', { name: /^Correctness/ }).click();
      await page.getByRole('button', { name: 'Request changes' }).click();
    },
    whatWasLeft: (page: Page) => page.getByText('“Where I left off”'),
    missing: 'There’s no code review called “nope”.',
  },
  {
    kind: 'a lab',
    address: '/labs/ticket-sale',
    oldAddress: '/#/blueprints/ticket-sale',
    title: 'Sell 1,500 tickets to 20,000 people',
    list: { address: '/#/labs', name: 'All labs' },
    statement: /the site stopped responding, and two people were sold the same seat/,
    toSelect: (page: Page) => page.getByText(/two people were sold the same seat/),
    fixed: '.workspace',
    whenOpen: (page: Page) => page.getByRole('button', { name: 'Run the evening' }),
    playSome: async (page: Page) => {
      await page.getByRole('button', { name: 'Run the evening' }).click();
      await expect(page.getByRole('heading', { name: /of \d targets met/ })).toBeVisible();
    },
    whatWasLeft: (page: Page) => page.getByRole('heading', { name: /of \d targets met/ }),
    missing: 'There’s no lab called “nope”.',
  },
];

for (const { kind, address, title, list, statement, ...rest } of pages) {
  test.describe(kind, () => {
    // A phone, a laptop with what the player answers with under the brief, and a wide screen.
    for (const width of [320, 1100, 1280]) {
      test(`stays as it was when the app takes over, ${width} px wide`, async ({ page }) => {
        await page.setViewportSize({ width, height: 700 });
        const release = await holdScripts(page);
        await page.goto(address, { waitUntil: 'commit' });
        await expect(page.getByText(statement)).toBeVisible();
        await expect(page.getByRole('main').getByRole('button')).toHaveCount(0);
        await stylesAndFonts(page);
        await expectNoSidewaysScroll(page);
        await expectNoAxeViolations(page);
        const before = await layout(page, rest.fixed);
        await rest.toSelect(page).selectText();
        const text = await selected(page);
        await page.evaluate(() => scrollTo(0, 40));

        release();
        await expect(rest.whenOpen(page)).toBeVisible();
        expect(await layout(page, rest.fixed)).toEqual(before);
        expect(await page.evaluate(() => scrollY)).toBe(40);
        expect(await selected(page)).toBe(text);
        await expectNoAxeViolations(page);
      });

      test(`keeps its place for a player who was here before, ${width} px wide`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 700 });
        await page.goto(address);
        await rest.playSome(page);

        // Not a reload, which goes back to where the page was scrolled to.
        await page.goto(list.address);
        const release = await holdScripts(page);
        await page.goto(address, { waitUntil: 'commit' });
        await expect(page.getByText(statement)).toBeVisible();
        await stylesAndFonts(page);
        const before = await page.getByText(statement).boundingBox();
        release();
        await expect(rest.whatWasLeft(page)).toBeVisible();
        expect(await page.getByText(statement).boundingBox()).toEqual(before);
      });
    }

    test.describe('with scripts blocked', () => {
      test.use({ javaScriptEnabled: false });

      test('shows the task, and says what solving it needs', async ({ page }) => {
        await page.goto(address);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
        await expect(page.getByText(statement)).toBeVisible();
        // Playwright's text search skips what's in here.
        await expect(page.locator('noscript p')).toHaveText(/^You need JavaScript/);
        await expect(page.locator('noscript p')).toBeVisible();
      });
    });

    test('is where an old link leads, which Back skips', async ({ page }) => {
      await page.goto(list.address);
      await page.goto(rest.oldAddress);
      await expect(page).toHaveURL(new RegExp(`[^#]${address}$`));
      await expect(page.getByText(statement)).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`${list.address}$`));
    });

    test('answers 404 for one that doesn’t exist', async ({ page }) => {
      const response = await page.goto(address.replace(/[^/]+$/, 'nope'));
      expect(response?.status()).toBe(404);
      await expect(page.getByText(rest.missing)).toBeVisible();
      await expect(page.getByRole('link', { name: list.name })).toBeVisible();
    });
  });
}
