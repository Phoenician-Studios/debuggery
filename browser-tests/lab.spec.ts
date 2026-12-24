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
    await page.goto(`/#/blueprints/${id}`);
    await page.getByRole('button', { name: button }).click();
    await expect(page.getByRole('heading', { name: /of \d targets met/ })).toBeVisible();
    await expectNoAxeViolations(page);
  });
}
