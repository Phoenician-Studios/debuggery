import { expect } from '@playwright/test';
import { test } from './site.ts';

test('asks about the chosen subject until every question was asked', async ({ page }) => {
  await page.goto('/#/interviews');
  await page.getByText('Python', { exact: true }).click();
  await expect(page.getByRole('checkbox', { name: 'Python' })).toBeChecked();
  const status = page.getByRole('status');
  const count = Number.parseInt((await status.textContent()) ?? '', 10);
  await page.getByRole('link', { name: 'Start with a question' }).click();

  const asked = new Set<string>();
  for (let answered = 0; answered < count; answered += 1) {
    asked.add(page.url());
    await page.getByRole('button', { name: 'Show the points' }).click();
    await page.getByRole('link', { name: 'Yes, most of them' }).click();
  }
  await expect(status).toContainText('That was the last one.');
  expect(asked.size).toBe(count);
});
