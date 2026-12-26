import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { holdScripts, layout, stylesAndFonts } from './takingOver.ts';

const problem = '/problems/connect-once';

const editor = (page: Page) => page.getByRole('textbox', { name: 'Your code' });
const statement = (page: Page) => page.getByText(/ask for the database connection/);
const selected = (page: Page) => page.evaluate(() => String(getSelection()));

for (const width of [320, 1280]) {
  test(`stays as it was when the app takes over, ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    const release = await holdScripts(page);
    await page.goto(problem, { waitUntil: 'commit' });
    await expect(statement(page)).toBeVisible();
    await expect(page.getByRole('main').getByRole('button')).toHaveCount(0);
    await stylesAndFonts(page);
    await expectNoSidewaysScroll(page);
    const before = await layout(page);
    await statement(page).selectText();
    const text = await selected(page);
    await page.evaluate(() => scrollTo(0, 40));

    release();
    await expect(editor(page)).toBeVisible();
    expect(await layout(page)).toEqual(before);
    expect(await page.evaluate(() => scrollY)).toBe(40);
    expect(await selected(page)).toBe(text);
    await expectNoAxeViolations(page);
  });

  test(`keeps the statement in place for a player who was here before, ${width} px wide`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.goto(problem);
    await editor(page).press('ControlOrMeta+a');
    await page.keyboard.insertText('// Where I left off');
    await page.evaluate(() => {
      localStorage.setItem('debuggery.problems.solved', '["connect-once"]');
      localStorage.setItem('debuggery.workspace.brief-width', '26');
    });

    // Not a reload, which goes back to where the page was scrolled to.
    await page.goto('/#/problems');
    const release = await holdScripts(page);
    await page.goto(problem, { waitUntil: 'commit' });
    await expect(statement(page)).toBeVisible();
    await stylesAndFonts(page);
    const before = await statement(page).boundingBox();
    release();
    await expect(editor(page)).toHaveText('// Where I left off');
    await expect(page.getByRole('heading', { name: 'Solved' })).toBeAttached();
    expect(await statement(page).boundingBox()).toEqual(before);
  });
}

test.describe('with scripts blocked', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the task, and says what solving it needs', async ({ page }) => {
    await page.goto(problem);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Do the setup only once');
    await expect(statement(page)).toBeVisible();
    await expect(page.getByRole('group', { name: 'Your code' })).toContainText('Not written yet');
    // Playwright's text search skips what's in here.
    await expect(page.locator('noscript p')).toHaveText(/^You need JavaScript/);
    await expect(page.locator('noscript p')).toBeVisible();
    await expect(page.getByText('Show a solution')).toBeHidden();
  });
});

test('sends an old link on to the page, which Back skips', async ({ page }) => {
  await page.goto('/#/problems');
  await page.goto(`/#${problem}`);
  await expect(page).toHaveURL(new RegExp(`[^#]${problem}$`));
  await expect(statement(page)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/#\/problems$/);
});

test('answers 404 for a Problem that doesn’t exist', async ({ page }) => {
  const response = await page.goto('/problems/sort-it');
  expect(response?.status()).toBe(404);
  await expect(page.getByText('There’s no problem called “sort-it”.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'All problems' })).toBeVisible();
});
