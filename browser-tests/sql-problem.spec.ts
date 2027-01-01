import { readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

const address = '/problems/rides-in-june';
const solution = readFileSync(
  new URL('../problems/rides-in-june/solution.sql', import.meta.url),
  'utf8',
);
const endlessQuery = `with recursive number (n) as (select 1 union all select n + 1 from number)
select n, n from number`;

const editor = (page: Page) => page.getByRole('textbox', { name: 'Your code' });

/** Only uses the keyboard. Tab writes spaces in the editor, until Escape. */
async function run(page: Page, query: string) {
  await editor(page).press('ControlOrMeta+a');
  await page.keyboard.insertText(query);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Run the tests' })).toBeFocused();
  await page.keyboard.press('Enter');
}

/** The addresses of what the page downloads of PostgreSQL, as it does so. */
function postgresDownloads(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (request) => {
    if (/pglite|initdb/.test(request.url())) urls.push(request.url());
  });
  return urls;
}

test('downloads PostgreSQL with the first run, and runs queries on it', async ({ page }) => {
  const downloads = postgresDownloads(page);
  await page.goto(address);
  await expect(editor(page)).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(downloads).toEqual([]);
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  await run(page, 'select name\nfrom stations');
  await expect(page.getByText('Line 2: relation "stations" does not exist')).toBeVisible();
  await run(page, solution.replace('count(ride.id)', 'count(*)'));
  await expect(page.getByText(/^2 of \d+ tests fail/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
  await run(page, solution);
  await expect(page.getByText(/^All \d+ tests pass/)).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
  expect(downloads).toHaveLength(3);
});

test('opens the first failing test, and the next one with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(address);
  await run(page, 'select name, 0 from station');
  const messages = page.locator('.compared-results');
  await expect(messages.first()).toBeVisible();
  await expect(messages.nth(1)).toBeHidden();

  const second = page.locator('summary', { hasText: 'counts 0 for a station without any rides' });
  await second.focus();
  await page.keyboard.press('Enter');
  await expect(messages.nth(1)).toBeVisible();
  await expect(messages.nth(2)).toBeHidden();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
});

test('shows a space too many in a value', async ({ page }) => {
  await page.goto(address);
  await run(page, "select 'Old  Mill', 0");
  const value = page.locator('.compared-results td', { hasText: 'Old' }).first();
  expect(await value.innerText()).toContain('Old  Mill');
});

test('fits a phone that’s 320 px wide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(address);
  await run(page, solution.replace('left join', 'join'));
  await expect(page.getByText(/^\d+ of \d+ tests fail/)).toBeVisible();
  await page.getByText('Show a solution').click();
  await expect(page.getByRole('group', { name: 'Reference solution' })).toBeVisible();
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
});

test('stops a query that never ends, and runs the next one without a new download', async ({
  page,
}) => {
  const downloads = postgresDownloads(page);
  await page.goto(address);
  await run(page, endlessQuery);
  await expect(page.getByText(/^Stopped after 5 seconds.*recursive query/)).toBeVisible();
  await run(page, solution);
  await expect(page.getByText(/^All \d+ tests pass/)).toBeVisible();
  expect(downloads).toHaveLength(3);
});

test('says what to do when the download fails, and then does it', async ({ page }) => {
  await page.route(/pglite\.wasm/, (route) => route.abort());
  await page.goto(address);
  await run(page, solution);
  await expect(
    page.getByText('PostgreSQL didn’t download. Check your connection, then try again.'),
  ).toBeVisible();
  await page.unroute(/pglite\.wasm/);
  await page.getByRole('button', { name: 'Run the tests' }).click();
  await expect(page.getByText(/^All \d+ tests pass/)).toBeVisible();
});

test('keeps the Worker that runs queries on its own', async ({ page, pageErrors }) => {
  const elsewhere = 'https://elsewhere.example/script.js';
  await page.route(elsewhere, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: 'export const from = "elsewhere";',
    }),
  );
  await page.goto(address);
  const starting = page.waitForEvent('worker', (worker) => /\/worker-/.test(worker.url()));
  await run(page, solution);
  const worker = await starting;
  await expect(page.getByText(/^All \d+ tests pass/)).toBeVisible();

  const outcomeOf = (attempt: string) =>
    worker.evaluate<string>(`${attempt}.then(() => 'worked', () => 'blocked')`);
  expect(await outcomeOf("fetch('/api/health')")).toBe('blocked');
  expect(await outcomeOf(`import('${elsewhere}')`)).toBe('blocked');
  // The browser says why. Those are the only errors.
  expect(pageErrors.splice(0).filter((error) => !/default-src|script-src/.test(error))).toEqual([]);
});
