import { expect } from '@playwright/test';
import { expectNoAxeViolations, test } from './site.ts';

test('reviews a pull request and compares it with a senior reviewer', async ({ page }) => {
  await page.goto('/#/reviews');
  await page.getByRole('link', { name: /Let members renew a loan online/ }).click();
  await page.getByRole('button', { name: /const dueOn = addDays/ }).click();
  await expectNoAxeViolations(page);
  await page.getByRole('button', { name: /^Correctness/ }).click();
  await page.getByRole('button', { name: 'Request changes' }).click();

  await expect(
    page.getByRole('heading', { name: 'You found 1 of the 3 problems' }),
  ).toBeInViewport();
  await expectNoAxeViolations(page);
  const sideways = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(sideways).toBeLessThanOrEqual(0);
});
