import { expect } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { stylesAndFonts } from './takingOver.ts';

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
  await expectNoSidewaysScroll(page);
});

test('leads from one comment of the senior reviewer to the next', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/reviews/renew-a-loan');
  await page.getByRole('button', { name: 'Approve' }).click();
  await stylesAndFonts(page);
  await page
    .getByRole('button', { name: 'The two weeks start today, not on the due date' })
    .click();

  // On a phone, both comments are about as tall as the screen, so only their start has to fit.
  const startOf = (kind: string) => page.getByText(`A senior reviewer · ${kind}`);
  await expect(startOf('Correctness')).toBeInViewport({ ratio: 1 });
  const line = page.getByRole('listitem').filter({ hasText: 'const dueOn = addDays(today' });
  await expect(line.locator('.code-line')).toBeInViewport();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: /^Next: The response contains/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(startOf('Security')).toBeInViewport({ ratio: 1 });
  await expectNoAxeViolations(page);
  await expectNoSidewaysScroll(page);
});
