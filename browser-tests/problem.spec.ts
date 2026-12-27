import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { expectNoSidewaysScroll, test } from './site.ts';

const problemId = 'mailing-batches';
const solution = readFileSync(
  new URL(`../problems/${problemId}/solution.ts`, import.meta.url),
  'utf8',
);

// The code runs in a Worker with a policy of its own, which only a real browser enforces.
test('runs the code a player writes', async ({ page }) => {
  await page.goto(`/problems/${problemId}`);
  // With `fill`, a slow machine types before the editor has noticed that everything is selected.
  await page.getByRole('textbox', { name: 'Your code' }).press('ControlOrMeta+a');
  await page.keyboard.insertText(solution);
  await page.getByRole('button', { name: 'Run the tests' }).click();
  await expect(page.getByText(/^All \d+ tests pass/)).toBeVisible();
});

test('shows the whole editor', async ({ page }) => {
  await page.goto(`/problems/${problemId}`);
  await expect(page.getByRole('textbox', { name: 'Your code' })).toBeVisible();
  // It takes the place of code that's only for reading, and what doesn't fit there is cut off.
  const cutOff = await page
    .locator('.editor-place')
    .evaluate((place) => place.scrollHeight - place.clientHeight);
  expect(cutOff).toBeLessThanOrEqual(1);
});

test('wraps the name of a test under its own start', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(`/problems/${problemId}`);
  await page.getByRole('button', { name: 'Run the tests' }).click();
  const result = page.getByRole('listitem').filter({ hasText: /^Fail/ }).first();
  const lineStarts = await result.evaluate((item) => {
    const range = document.createRange();
    const name = [...item.childNodes].filter(({ nodeType }) => nodeType === Node.TEXT_NODE);
    range.setStartBefore(name[0] ?? item);
    range.setEndAfter(name.at(-1) ?? item);
    return [...range.getClientRects()].filter(({ width }) => width > 10).map(({ left }) => left);
  });
  expect(lineStarts.length).toBeGreaterThan(1);
  // The first line starts with the space after the verdict.
  expect(Math.max(...lineStarts) - Math.min(...lineStarts)).toBeLessThan(8);
});

test('has the solution on the page only once it’s opened', async ({ page }) => {
  await page.goto(`/problems/${problemId}`);
  await expect(page.getByRole('textbox', { name: 'Your code' })).toBeVisible();
  // Hidden or not, because the browser's search and search engines read both.
  const answer = page.getByText('One way to write it');
  await expect(answer).toHaveCount(0);

  await page.getByText('Show a solution').focus();
  await page.keyboard.press('Enter');
  await expect(answer).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(answer).toHaveCount(0);
});

// From 375 px on, a name in code stays whole in a table, so that's where a wide table sticks out.
for (const id of ['duplicate-contacts', 'search-as-you-type']) {
  test(`has room for the table that explains ${id}, 375 px wide`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`/problems/${id}`);
    await page.getByText('Show a solution').click();
    await expect(page.getByRole('table')).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
}
