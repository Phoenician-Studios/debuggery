import { expect } from '@playwright/test';
import { expectNoAxeViolations, test } from './site.ts';

const analyticsScript = 'https://static.cloudflareinsights.com/beacon.min.js';

for (const section of ['Bug Hunt', 'Incidents', 'Labs', 'Learn', 'Progress']) {
  test(`opens ${section} from the menu`, async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Main' });
    await menu.getByRole('link', { name: section }).click();
    await expect(menu.getByRole('link', { name: section })).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoAxeViolations(page);
  });
}

test('loads once and still works when analytics and the API are blocked', async ({ page }) => {
  // Cloudflare adds its script to the deployed page. Adding it here makes a local build the same.
  await page.route('/', async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const script = `<script type="module" src="${analyticsScript}"></script>`;
    await route.fulfill({ response, body: html.replace('</body>', `${script}</body>`) });
  });
  await page.route(`${analyticsScript}*`, (route) => route.abort());
  await page.route('**/api/**', (route) => route.abort());
  let loads = 0;
  page.on('domcontentloaded', () => (loads += 1));

  await page.goto('/#/bug-hunt');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Learn', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  expect(loads).toBe(1);
});
