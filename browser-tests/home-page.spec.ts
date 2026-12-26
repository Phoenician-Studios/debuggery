import { expect } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

test('shows a new visitor the first step without scrolling', async ({ page }) => {
  await page.goto('/');
  const start = page.getByRole('link', { name: 'Start with an easy bug' });
  // Clicking would scroll first, so this checks that nothing covers it, such as the menu on a phone.
  const isUncovered = await start.evaluate((link) => {
    const { x, y, width, height } = link.getBoundingClientRect();
    return link.contains(document.elementFromPoint(x + width / 2, y + height - 1));
  });
  expect(isUncovered).toBe(true);
  await expectNoAxeViolations(page);
  await expectNoSidewaysScroll(page);
});

test('leads somebody back to the incident they had open', async ({ page }) => {
  await page.goto('/incidents/members-only-pool');
  const title = await page.getByRole('heading', { level: 1 }).innerText();
  // The build wrote the text, so it's there before the app that remembers this page.
  await page.waitForFunction(() => localStorage.getItem('debuggery.last-opened') !== null);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome back.');
  const back = page.getByRole('link', { name: title });
  await expect(back).toBeInViewport({ ratio: 1 });
  await expectNoAxeViolations(page);
  await expectNoSidewaysScroll(page);
  await back.click();
  await expect(page).toHaveURL(/\/incidents\/members-only-pool$/);
});
