import { expect } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

const analyticsScript = 'https://static.cloudflareinsights.com/beacon.min.js';

const headings = {
  'Bug Hunt': 'Find the bug',
  Incidents: 'Incidents',
  Labs: 'Labs',
  Learn: 'Learn',
  Progress: 'Progress',
};

for (const [section, heading] of Object.entries(headings)) {
  test(`opens ${section} from the menu`, async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Main' });
    await menu.getByRole('link', { name: section }).click();
    await expect(menu.getByRole('link', { name: section })).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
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
  await expect(page.getByRole('heading', { level: 1, name: 'Find the bug' })).toBeVisible();
  await page.getByRole('link', { name: 'Learn', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  // index.html waits a second before it reloads for a missing file.
  await page.waitForTimeout(1_500);
  expect(loads).toBe(1);
});

test('keeps the footer out of sight while a page loads, so nothing jumps', async ({ page }) => {
  await page.route('**/assets/ProgressScreen-*.js', () => undefined);
  await page.goto('/#/progress');
  await expect(page.getByText('Loading…')).toBeAttached();
  await expect(page.getByRole('link', { name: 'Privacy' })).not.toBeInViewport();
});

test('has the picture and icons that chats and phones ask for', async ({ page, request }) => {
  await page.goto('/');
  const files = await page.evaluate(() =>
    [...document.querySelectorAll('link[rel*="icon"], link[rel="manifest"]')].map((link) =>
      link.getAttribute('href'),
    ),
  );
  const picture = await page.locator('meta[property="og:image"]').getAttribute('content');
  for (const file of [...files, new URL(picture ?? '').pathname]) {
    const response = await request.get(file ?? '');
    // A missing file can be answered with the home page, so the type is what tells them apart.
    expect(response.headers()['content-type'], file ?? '').toMatch(
      /^(image\/|application\/manifest)/,
    );
  }
});

for (const [name, heading] of [
  ['Problems', 'Problems'],
  ['Code review', 'Code review'],
  ['Interview practice', 'Interview practice'],
  ['Data structures and algorithms', 'Data structures and algorithms'],
] as const) {
  test(`opens ${name} from the footer, because the menu leaves it out`, async ({ page }) => {
    await page.goto('/lessons/java-arrays');
    await page.getByRole('contentinfo').getByRole('link', { name }).click();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
}
