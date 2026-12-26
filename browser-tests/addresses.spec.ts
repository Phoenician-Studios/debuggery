import { expect } from '@playwright/test';
import { expectNoAxeViolations, test } from './site.ts';

const mainScript = /\/assets\/index-[^/]+\.js$/;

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
  const response = await page.goto('/nowhere/at/all');
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle('Page not found · Debuggery');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  const menu = page.getByRole('navigation', { name: 'Main' });
  await expect(menu.getByRole('link', { name: 'Learn' })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think like an engineer.');
});

test('answers 404 for a missing file', async ({ request }) => {
  for (const file of ['/assets/index-from-last-week.js', '/favicon.ico']) {
    expect((await request.get(file)).status(), file).toBe(404);
  }
});

for (const [address, status, type] of [
  ['/?sign-in=failed', 200, 'text/html'],
  ['/lessons/java-arrays', 200, 'text/html'],
  ['/lessons/java-arrays/', 307, null],
  ['/sitemap.xml', 200, 'application/xml'],
  ['/robots.txt', 200, 'text/plain'],
  ['/api/health', 200, 'application/json'],
  ['/api/nowhere', 404, 'application/json'],
] as const) {
  test(`still answers ${address} with ${status}`, async ({ request }) => {
    const response = await request.get(address, { maxRedirects: 0 });
    expect(response.status()).toBe(status);
    if (type) expect(response.headers()['content-type']).toContain(type);
  });
}

test('waits and tries again when the main script answers 404, as it can after a release', async ({
  page,
}) => {
  const isMissing: boolean[] = [];
  await page.route(mainScript, async (route) => {
    isMissing.push(isMissing.length === 0);
    if (!isMissing.at(-1)) return route.continue();
    const response = await route.fetch({ url: new URL('/assets/gone.js', page.url()).href });
    expect(response.status()).toBe(404);
    return route.fulfill({ response });
  });
  await page.goto('/');
  await expect(page.getByText('Still loading…')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think like an engineer.');
  expect(isMissing).toEqual([true, false]);
});

test.describe('with scripts blocked', () => {
  test.use({ javaScriptEnabled: false });

  test('still says that a page doesn’t exist', async ({ page }) => {
    await page.goto('/nowhere');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  });
});
