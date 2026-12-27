import { expect } from '@playwright/test';
import { expectNoAxeViolations, test } from './site.ts';

const labs = {
  'ticket-sale': 'Run the evening',
  'short-links': 'Run the morning',
  'order-confirmations': 'Run the afternoon',
};

// The simulation runs in a Worker, which the site's policy has to allow.
for (const [id, button] of Object.entries(labs)) {
  test(`runs the ${id} simulation`, async ({ page }) => {
    await page.goto(`/labs/${id}`);
    await page.getByRole('button', { name: button }).click();
    await expect(page.getByRole('heading', { name: /of \d targets met/ })).toBeVisible();
    await expectNoAxeViolations(page);
  });
}

test('runs the ticket sale with a crowd of the player’s own', async ({ page }) => {
  await page.goto('/labs/ticket-sale');
  await page.getByLabel('My own crowd').check();
  await page.getByLabel('How many come').fill('5000');
  await page.getByRole('button', { name: 'Run your own crowd' }).click();
  await expect(
    page.getByRole('heading', { name: /^Your own crowd: \d of \d targets met/ }),
  ).toBeVisible();
  await expectNoAxeViolations(page);
});
