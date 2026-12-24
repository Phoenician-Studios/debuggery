import { expect } from '@playwright/test';
import { expectNoAxeViolations, test } from './site.ts';

test('makes a plan, and ticks off a question answered from it', async ({ page }) => {
  await page.goto('/#/interviews');
  await page.getByRole('link', { name: 'Make a plan' }).click();
  await page.getByText('Frontend', { exact: true }).click();
  await page.getByText('3 days', { exact: true }).click();
  await page.getByRole('button', { name: 'Make the plan' }).click();
  await expect(page.getByText('Frontend with React, 3 days, about 1 hour a day.')).toBeVisible();
  await expectNoAxeViolations(page);

  await page.getByRole('link', { name: 'The question about Closures' }).click();
  await page.getByRole('button', { name: 'Show the points' }).click();
  await page.getByRole('link', { name: 'Yes, most of them' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Interview plan' })).toBeFocused();
  await expect(page.getByRole('listitem').filter({ hasText: 'Closures Done' })).toBeVisible();

  await page.reload();
  await expect(page.getByText('Frontend with React, 3 days, about 1 hour a day.')).toBeVisible();

  await page.getByRole('link', { name: 'Closures', exact: true }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Closures' })).toBeVisible();
  await page.getByText('What a good answer covers').click();
  await page.getByRole('button', { name: 'Ask me again later' }).click();
  await expect(page.getByText('Interview practice will ask you this one again.')).toBeVisible();
  await page.getByRole('link', { name: 'Back to your plan' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Interview plan' })).toBeFocused();

  // Only a real dialog keeps the page behind it from taking focus.
  await page.getByRole('button', { name: 'Remove the plan' }).click();
  await page.getByRole('button', { name: 'Remove it' }).click();
  await expect(page.getByRole('button', { name: 'Make the plan' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Interview plan' })).toBeFocused();
});
