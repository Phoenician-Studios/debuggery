import { readFileSync } from 'node:fs';
import { expect } from '@playwright/test';
import { test } from './site.ts';

const problemId = 'mailing-batches';
const solution = readFileSync(
  new URL(`../problems/${problemId}/solution.ts`, import.meta.url),
  'utf8',
);

// The code runs in a Worker with a policy of its own, which only a real browser enforces.
test('runs the code a player writes', async ({ page }) => {
  await page.goto(`/#/problems/${problemId}`);
  // With `fill`, a slow machine types before the editor has noticed that everything is selected.
  await page.getByRole('textbox', { name: 'Your code' }).press('ControlOrMeta+a');
  await page.keyboard.insertText(solution);
  await page.getByRole('button', { name: 'Run the tests' }).click();
  await expect(page.getByText(/^All \d+ tests pass/)).toBeVisible();
});
