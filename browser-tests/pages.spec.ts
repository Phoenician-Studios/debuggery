import { expect } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, keepMapStill, test } from './site.ts';

const analyticsScript = 'https://static.cloudflareinsights.com/beacon.min.js';

const practice = {
  'Bug Hunt': 'Find the bug',
  Incidents: 'Incidents',
  'Code review': 'Code review',
  Problems: 'Problems',
  Labs: 'Labs',
};

for (const [section, heading] of Object.entries(practice)) {
  test(`opens ${section} from Practice in the menu`, async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Main' });
    const opener = menu.getByRole('button', { name: 'Practice' });
    const link = menu.getByRole('link', { name: section });
    await expect(link).toBeHidden();
    await opener.click();
    await expect(menu.getByRole('link', { name: 'Labs' })).toBeInViewport({ ratio: 1 });
    await expectNoAxeViolations(page);
    await link.click();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(link).toBeHidden();
    await expect(opener).toHaveAttribute('aria-current', 'true');
    await expectNoSidewaysScroll(page);
  });
}

test('opens Practice with the keyboard, on a page that has been scrolled', async ({ page }) => {
  await page.goto('/lessons/java-arrays');
  const menu = page.getByRole('navigation', { name: 'Main' });
  const opener = menu.getByRole('button', { name: 'Practice' });
  await expect(menu.getByRole('link', { name: 'Learn' })).toHaveAttribute('aria-current', 'true');
  await page.evaluate(() => window.scrollTo(0, 1_000));
  await opener.press('Enter');
  await expect(menu.getByRole('link', { name: 'Bug Hunt' })).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Tab');
  await expect(menu.getByRole('link', { name: 'Bug Hunt' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu.getByRole('link', { name: 'Bug Hunt' })).toBeHidden();
  await expect(opener).toBeFocused();
});

test('keeps the menu in view on a page to read, and not where there’s something to solve', async ({
  page,
}) => {
  const learn = page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Learn', includeHidden: true });
  const scrollDown = () => page.evaluate(() => window.scrollTo(0, 600));
  await page.goto('/lessons/java-arrays');
  await scrollDown();
  await expect(learn).toBeInViewport({ ratio: 1 });
  await page.goto('/problems/connect-once');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await scrollDown();
  await expect(learn).not.toBeInViewport();
});

const headings = {
  Learn: 'Learn',
  Interviews: 'Interview practice',
  Progress: 'Progress',
};

for (const [section, heading] of Object.entries(headings)) {
  test(`opens ${section} from the menu`, async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Main' });
    await menu.getByRole('link', { name: section }).click();
    await expect(menu.getByRole('link', { name: section })).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeFocused();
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

  await keepMapStill(page);
  await page.goto('/#/bug-hunt');
  await expect(page.getByRole('heading', { level: 1, name: 'Find the bug' })).toBeFocused();
  await page.getByRole('link', { name: 'Learn', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeFocused();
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
  ['Interview practice', 'Interview practice'],
  ['Data structures and algorithms', 'Data structures and algorithms'],
] as const) {
  test(`opens ${name} from the footer`, async ({ page }) => {
    await page.goto('/lessons/java-arrays');
    await page.getByRole('contentinfo').getByRole('link', { name }).click();
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeFocused();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expectNoSidewaysScroll(page);
  });
}
