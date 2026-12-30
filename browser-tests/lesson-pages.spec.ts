import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, keepMapStill, test } from './site.ts';
import { holdScripts, layout, scripts, stylesAndFonts } from './takingOver.ts';

const lesson = '/lessons/java-arrays';

const markAsRead = (page: Page) => page.getByRole('button', { name: 'Mark as read' });

const trackList = (page: Page) => page.getByRole('navigation', { name: 'Java, all lessons' });

const sectionList = (page: Page) => page.getByRole('navigation', { name: 'On this page' });

// The second one has a drawing and an experiment, and the third has editors that
// guess their height wrong until they're scrolled into view, and suggests something elsewhere on
// the site, because it's the last in its track. The last one has a switch between languages.
for (const [address, width] of [
  ['/lessons/java-streams', 320],
  ['/lessons/java-streams', 1280],
  ['/lessons/db-lost-updates', 320],
  ['/lessons/db-lost-updates', 1280],
  ['/lessons/math-slopes', 320],
  ['/lessons/math-slopes', 1280],
  ['/lessons/java-variables', 320],
  ['/lessons/java-variables', 1280],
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
    await expect(page.getByText('is an ordered collection of values')).toBeVisible();
    await expect(page.getByRole('group', { name: 'Example 1, code' })).toContainText('ArrayList');
    await expect(page.getByRole('link', { name: /^Next lesson: / })).toBeVisible();
    await expect(markAsRead(page)).toBeHidden();
    await expect(sectionList(page)).toBeHidden();
  });

  test('leads to the other lessons of the track', async ({ page }) => {
    await page.goto(lesson);
    await trackList(page)
      .getByText(/^All \d+ lessons$/)
      .click();
    await trackList(page).getByRole('link', { name: 'Threads' }).first().click();
    await expect(page).toHaveURL(/\/lessons\/java-/);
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

test('keeps the list of lessons in view, and clear of the footer', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto(lesson);
  const open = trackList(page).getByRole('link', { name: 'Arrays and ArrayList' });
  await expect(open).toHaveAttribute('aria-current', 'page');
  await page.evaluate(() => scrollTo(0, 1200));
  await expect(open).toBeInViewport();

  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  const list = await trackList(page).boundingBox();
  const footer = await page.getByRole('contentinfo').boundingBox();
  expect((list?.y ?? 0) + (list?.height ?? 0)).toBeLessThanOrEqual(footer?.y ?? 0);
});

test('keeps the text when the scripts are gone, and says to reload', async ({ page }) => {
  await page.route(scripts, (route) => route.abort());
  await page.goto(lesson);
  await expect(page.getByText(/Reload the page to get the rest/)).toBeVisible({ timeout: 40_000 });
  await expect(page.getByText('is an ordered collection of values')).toBeVisible();
});

test('keeps the text when only the lesson’s own script is gone', async ({ page }) => {
  // Requests, because the first page can try again before it counts as loaded.
  let loads = 0;
  page.on('request', (request) => (loads += request.isNavigationRequest() ? 1 : 0));
  await page.route('**/assets/openBuiltLesson-*.js', (route) => route.abort());
  await page.goto(lesson);
  await expect(page.getByText(/Reload the page to get the rest/)).toBeVisible();
  await expect(page.getByText('is an ordered collection of values')).toBeVisible();
  // It tries the page once more by itself, which gets the new names after a release.
  expect(loads).toBe(2);
});

test('goes back and forward between a lesson and the rest of the site', async ({ page }) => {
  await keepMapStill(page);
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

test('tells search engines about every page with an address of its own', async ({
  page,
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(([, url = '']) => url);
  expect(urls).toContain(`https://debuggery.io${lesson}`);
  expect(urls).toContain('https://debuggery.io/dsa/hash-map');
  expect(urls).toContain('https://debuggery.io/paths/on-call');
  expect(urls).toContain('https://debuggery.io/big-o/memory');
  expect(urls).toContain('https://debuggery.io/problems/connect-once');
  expect(urls).toContain('https://debuggery.io/incidents/charged-twice');
  expect(urls).toContain('https://debuggery.io/reviews/renew-a-loan');
  expect(urls).toContain('https://debuggery.io/labs/ticket-sale');
  const titles = new Set<string | undefined>();
  for (const url of urls.filter((each) => !each.endsWith('/'))) {
    const response = await request.get(new URL(url).pathname, { maxRedirects: 0 });
    expect(response.status(), url).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<link rel="canonical" href="${url}" />`);
    titles.add(/<title>(.+?)<\/title>/.exec(html)?.[1]);
    expect(html, url).toMatch(/<meta name="description" content=".+"/);
  }
  expect(titles.size).toBe(urls.length - 1);

  const missing = await page.goto(`${lesson}-and-more`);
  expect(missing?.status()).toBe(404);
  await expect(page.getByText('There’s no lesson called “java-arrays-and-more”.')).toBeVisible();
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

test.describe('in a narrow window with a mouse', () => {
  // A touch screen doesn't show the note about the keyboard.
  test.use({ viewport: { width: 390, height: 800 }, isMobile: false, hasTouch: false });

  test('shows the whole note under an editor, and holds still when it arrives', async ({
    page,
  }) => {
    const release = await holdScripts(page);
    await page.goto('/lessons/references', { waitUntil: 'commit' });
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await stylesAndFonts(page);
    const before = await layout(page);

    release();
    const example = page.getByRole('region', { name: 'Example 1' });
    await expect(example.getByRole('textbox', { name: 'Example 1, code' })).toBeVisible();
    await expect(page.getByText('The editor is still loading')).toHaveCount(0);
    expect(await layout(page)).toEqual(before);
    const cutOff = await example
      .locator('.editor-place')
      .evaluate(({ scrollHeight, clientHeight }) => scrollHeight - clientHeight);
    expect(cutOff).toBe(0);
  });
});
