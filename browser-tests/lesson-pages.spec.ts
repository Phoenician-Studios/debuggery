import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, test } from './site.ts';

const lesson = '/lessons/java-arrays';
const scripts = '**/assets/*.js';

const markAsRead = (page: Page) => page.getByRole('button', { name: 'Mark as read' });

const sectionList = (page: Page) => page.getByRole('navigation', { name: 'On this page' });

/**
 * Where each part of the page is, to compare before and after the app takes over. The list of
 * sections is left out, because on a wide screen it only appears then, in the empty margin. So is
 * what's inside an editor, which isn't the code that was there to read.
 */
function layout(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('header, h1, h2, p, pre, li, .button, .editor-place, footer')]
      .filter(
        (element) =>
          !element.closest('.contents') && !element.parentElement?.closest('.editor-place'),
      )
      // The ways to sign in are in a menu that's closed, so they're nowhere on the page yet.
      .filter((element) => element.checkVisibility())
      .map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const isEditor = element.matches('.editor-place');
        const text = isEditor ? 'editor' : element.textContent.trim().slice(0, 30);
        return [text, ...[x, y + scrollY, width, height].map(Math.round)].join(' ');
      }),
  );
}

/** Waits for the files that change how the page looks, whether the app is there or not. */
async function stylesAndFonts(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].every(
      ({ sheet }) => sheet !== null,
    ),
  );
  await page.evaluate(() => Promise.all([...document.fonts].map((font) => font.load())));
}

/** Keeps the scripts back until the test lets them go, as a slow connection would. */
async function holdScripts(page: Page): Promise<() => void> {
  let release: (() => void) | undefined;
  const released = new Promise((resolve) => (release = () => resolve(undefined)));
  await page.route(scripts, async (route) => {
    await released;
    await route.continue();
  });
  return () => release?.();
}

// The second one has a drawing and an experiment, and the third has editors that
// guess their height wrong until they're scrolled into view.
for (const [address, width] of [
  [lesson, 320],
  [lesson, 1280],
  ['/lessons/db-lost-updates', 320],
  ['/lessons/db-lost-updates', 1280],
  ['/lessons/math-slopes', 320],
  ['/lessons/math-slopes', 1280],
] as const) {
  test(`keeps ${address} as it was when the app takes over, ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const release = await holdScripts(page);
    await page.goto(address, { waitUntil: 'commit' });
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(markAsRead(page)).toBeHidden();
    await stylesAndFonts(page);
    await expect(sectionList(page).getByText('On this page')).toBeVisible({
      visible: width < 1248,
    });
    const before = await layout(page);

    // The reader is halfway down with some text selected, and neither may be lost.
    await page.evaluate(() => {
      scrollTo(0, 900);
      getSelection()?.selectAllChildren(document.querySelectorAll('main p')[3] as Element);
    });
    const selected = await page.evaluate(() => getSelection()?.toString());
    expect(selected).not.toBe('');

    release();
    await expect(markAsRead(page)).toBeVisible();
    await expect(sectionList(page).getByText('On this page')).toBeVisible();
    await expect(page.getByText('The editor is still loading')).toHaveCount(0);
    expect(await layout(page)).toEqual(before);
    expect(await page.evaluate(() => scrollY)).toBe(900);
    expect(await page.evaluate(() => getSelection()?.toString())).toBe(selected);
    await expectNoAxeViolations(page);
  });
}

test.describe('with scripts blocked', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the text and the code', async ({ page }) => {
    await page.goto(lesson);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Arrays and ArrayList');
    await expect(page.getByText('holds a fixed number of values of one type')).toBeVisible();
    await expect(page.getByRole('group', { name: 'Example 1, code' })).toContainText('int[]');
    await expect(page.getByRole('link', { name: /^Next lesson: / })).toBeVisible();
    await expect(markAsRead(page)).toBeHidden();
    await expect(sectionList(page)).toBeHidden();
  });

  test('shows the code of an example, without the buttons', async ({ page }) => {
    await page.goto('/lessons/arrays');
    await expect(page.getByRole('group', { name: 'Example 1, code' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Run it' })).toHaveCount(0);
  });

  test('shows the first step of a drawing, without the buttons', async ({ page }) => {
    await page.goto('/lessons/db-lost-updates');
    await expect(page.getByText('Step 1 of')).toBeHidden();
    await expect(page.getByRole('group').getByRole('img').first()).toBeVisible();
    await expect(page.locator('.experiment')).toBeHidden();
  });
});

test('keeps the text when the scripts are gone, and says to reload', async ({ page }) => {
  await page.route(scripts, (route) => route.abort());
  await page.goto(lesson);
  await expect(page.getByText(/Reload the page to get the rest/)).toBeVisible({ timeout: 40_000 });
  await expect(page.getByText('holds a fixed number of values of one type')).toBeVisible();
});

test('keeps the text when only the lesson’s own script is gone', async ({ page }) => {
  // Requests, because the first page can try again before it counts as loaded.
  let loads = 0;
  page.on('request', (request) => (loads += request.isNavigationRequest() ? 1 : 0));
  await page.route('**/assets/openBuiltLesson-*.js', (route) => route.abort());
  await page.goto(lesson);
  await expect(page.getByText(/Reload the page to get the rest/)).toBeVisible();
  await expect(page.getByText('holds a fixed number of values of one type')).toBeVisible();
  // It tries the page once more by itself, which gets the new names after a release.
  expect(loads).toBe(2);
});

test('goes back and forward between a lesson and the rest of the site', async ({ page }) => {
  await page.goto('/#/bug-hunt');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find the bug');
  await page.goto(lesson);
  await expect(markAsRead(page)).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/#\/bug-hunt$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find the bug');
  await page.goForward();
  await expect(page).toHaveURL(new RegExp(`${lesson}$`));
  await expect(markAsRead(page)).toBeVisible();
});

test('goes back to where the reader left the list', async ({ page }) => {
  await page.goto('/#/lessons/track/java');
  const link = page.locator('.track__lessons a[href="/lessons/java-threads"]');
  await link.scrollIntoViewIfNeeded();
  const left = await page.evaluate(() => scrollY);
  expect(left).toBeGreaterThan(500);
  await link.click();
  await expect(page).toHaveURL(/\/lessons\/java-threads$/);
  await expect(markAsRead(page)).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(0);

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Java');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(left);
});

test('remembers that a lesson is read, here and on Learn', async ({ page }) => {
  await page.goto(lesson);
  await markAsRead(page).click();
  await expect(page.getByText('You’ve read this one.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('You’ve read this one.')).toBeVisible();
  await page.goto('/#/lessons/track/java');
  await expect(page.getByText(/· 1 read$/).first()).toBeVisible();
});

test('sends an old link on to the lesson', async ({ page }) => {
  await page.goto('/#/bugs');
  await page.goto(`/#${lesson}`);
  await expect(page).toHaveURL(new RegExp(`[^#]${lesson}$`));
  await expect(markAsRead(page)).toBeVisible();
  // The old address leaves no step, or Back would send the reader here again.
  await page.goBack();
  await expect(page).toHaveURL(/\/#\/bugs$/);
});

test('tells search engines about the lessons and nothing else', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(([, url = '']) => url);
  expect(urls).toContain(`https://debuggery.io${lesson}`);
  for (const url of urls.filter((each) => !each.endsWith('/'))) {
    const response = await request.get(new URL(url).pathname, { maxRedirects: 0 });
    expect(response.status(), url).toBe(200);
    expect(await response.text()).toContain(`<link rel="canonical" href="${url}" />`);
  }

  await page.goto(`${lesson}-and-more`);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});

test('changes and runs an example on the lesson’s own page', async ({ page }) => {
  await page.goto('/lessons/arrays');
  const example = page.getByRole('region', { name: 'Example 1' });
  const code = example.getByRole('textbox', { name: 'Example 1, code' });
  await code.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('console.log(6 * 7)');
  await example.getByRole('button', { name: 'Run it' }).click();
  await expect(example.getByText('Your run prints')).toBeVisible();
  await expect(example.getByRole('status')).toContainText('42');
});
