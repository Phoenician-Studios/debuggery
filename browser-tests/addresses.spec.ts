import { expect } from '@playwright/test';
import { expectNoAxeViolations, test } from './site.ts';

for (const [typed, address, heading] of [
  ['/problems', '/#/problems', 'Problems'],
  ['/incidents/', '/#/incidents', 'Incidents'],
  ['/lessons', '/#/learn', 'Learn'],
  ['/reviews?from=elsewhere', '/?from=elsewhere#/reviews', 'Code review'],
] as const) {
  test(`leads ${typed} to its page`, async ({ page, baseURL }) => {
    await page.goto(typed);
    await expect(page).toHaveURL(`${baseURL}${address}`);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
  });
}

test('answers 404 for a page that doesn’t exist, and leads home', async ({ page }) => {
  const response = await page.goto('/nowhere/at-all');
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle('Page not found · Debuggery');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  await expectNoAxeViolations(page);
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think like an engineer.');
});

test('answers 404 for a missing file', async ({ request }) => {
  for (const file of ['/assets/index-from-last-week.js', '/favicon.ico']) {
    expect((await request.get(file)).status(), file).toBe(404);
  }
});

test.describe('with scripts blocked', () => {
  test.use({ javaScriptEnabled: false });

  test('still says that a page doesn’t exist', async ({ page }) => {
    await page.goto('/nowhere');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  });
});
