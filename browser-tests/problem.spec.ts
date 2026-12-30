import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

const problemId = 'mailing-batches';
const solution = readFileSync(
  new URL(`../problems/${problemId}/solution.ts`, import.meta.url),
  'utf8',
);
const mergedLists = readFileSync(
  new URL('../problems/merge-settings/near-misses/merges-lists.ts', import.meta.url),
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
  const verdict = page.locator('.test-results__verdict').first();
  const lineStarts = await verdict.evaluate((element) => {
    const range = document.createRange();
    range.setStartAfter(element);
    range.setEndAfter(element.parentElement?.lastChild ?? element);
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

test('marks what differs in a value, on a phone that’s 320 px wide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/problems/merge-settings');
  await page.getByRole('textbox', { name: 'Your code' }).press('ControlOrMeta+a');
  await page.keyboard.insertText(mergedLists);
  await page.getByRole('button', { name: 'Run the tests' }).click();
  const marks = page.locator('.compared-values').first().locator('mark');
  await expect(marks.first()).toBeVisible();
  // The first item is right, and stays plain.
  await expect(marks).toHaveText(["'italic'", "'link'"]);
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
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
