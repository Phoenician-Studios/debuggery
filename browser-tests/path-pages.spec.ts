import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { holdScripts, stylesAndFonts } from './takingOver.ts';

const path = '/paths/on-call';
const goOn = (page: Page, title: string) =>
  page.getByRole('link', { name: new RegExp(`^(Start|Continue) with ${title}`) });

/** Where the heading and every page of the path are. */
const places = async (page: Page) => {
  const main = page.getByRole('main');
  const parts = [
    main.getByRole('heading', { level: 1 }),
    ...(await main.getByRole('listitem').all()),
  ];
  return Promise.all(parts.map((part) => part.boundingBox()));
};

for (const width of [320, 1280]) {
  test(`keeps the pages in place when it sees what’s done, ${width} px wide`, async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem('debuggery.lessons.read', '["debug-reproduce"]'),
    );
    await page.setViewportSize({ width, height: 800 });
    const release = await holdScripts(page);
    await page.goto(path, { waitUntil: 'commit' });
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await stylesAndFonts(page);
    await expectNoSidewaysScroll(page);
    const before = await places(page);

    release();
    await expect(page.getByText(/^1 of 20 done/)).toBeVisible();
    expect(await places(page)).toEqual(before);
    await expectNoSidewaysScroll(page);
    await expectNoAxeViolations(page);
  });
}

test('goes from Learn through a path with the keyboard, and remembers what’s done', async ({
  page,
}) => {
  await page.goto('/#/learn');
  await page.getByRole('link', { name: /^On call/ }).press('Enter');
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await goOn(page, 'Reproducing a bug').press('Enter');
  await expect(page).toHaveURL(/\/lessons\/debug-reproduce$/);
  await page.getByRole('button', { name: 'Mark as read' }).press('Enter');
  await expect(page.getByText('You’ve read this one.')).toBeVisible();

  await page.goBack();
  await expect(page.getByText(/^1 of 20 done/)).toBeVisible();
  await expect(goOn(page, 'Logging and breakpoints')).toBeVisible();
  await page.getByRole('link', { name: '← Learn' }).press('Enter');
  await expect(page.getByRole('link', { name: /^On call.*1 of 20 done/ })).toBeVisible();
});

test.describe('with scripts blocked', () => {
  test.use({ javaScriptEnabled: false });

  test('shows a path with all of its pages', async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('On call');
    await expect(goOn(page, 'Reproducing a bug')).toBeVisible();
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(20);
  });
});
