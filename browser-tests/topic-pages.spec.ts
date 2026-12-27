import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { holdScripts, layout, stylesAndFonts } from './takingOver.ts';

const language = (page: Page, name: string) =>
  page.getByRole('radio', { name: new RegExp(`^${name}`) });

const heading = (page: Page) => page.getByRole('heading', { level: 1 });

// The last one suggests something elsewhere on the site.
for (const [address, width] of [
  ['/dsa/hash-map', 320],
  ['/dsa/hash-map', 1280],
  ['/dsa/hash-map', 1440],
  ['/big-o/common-costs', 320],
  ['/big-o/common-costs', 1280],
  ['/dsa/dynamic-programming', 320],
] as const) {
  test(`keeps ${address} as it was when the app takes over, ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const release = await holdScripts(page);
    await page.goto(address, { waitUntil: 'commit' });
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(language(page, 'Java')).toHaveCount(0);
    await stylesAndFonts(page);
    await expectNoSidewaysScroll(page);
    const before = await layout(page);
    await page.evaluate(() => scrollTo(0, 900));

    release();
    await expect(language(page, 'TypeScript')).toBeChecked();
    await expect(page.getByText('The editor is still loading')).toHaveCount(0);
    expect(await layout(page)).toEqual(before);
    expect(await page.evaluate(() => scrollY)).toBe(900);
    await expectNoAxeViolations(page);
  });
}

test.describe('with scripts blocked', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the text, the costs and the code of a data structure', async ({ page }) => {
    await page.goto('/dsa/hash-map#java');
    await expect(heading(page)).toHaveText('Hash maps');
    await expect(page.getByText('is a data structure that stores values under keys')).toBeVisible();
    await expect(page.getByRole('table').first()).toBeVisible();
    await expect(page.getByRole('group', { name: /, in TypeScript, code$/ }).first()).toBeVisible();
    await expect(language(page, 'Java')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /^Next: / })).toBeVisible();
  });
});

test('opens in the language somebody chose last, and in the one an address names', async ({
  page,
}) => {
  await page.goto('/dsa/stack');
  await language(page, 'Java').check({ force: true });
  await expect(page).toHaveURL(/\/dsa\/stack#java$/);
  await expect(page.getByRole('heading', { name: 'In Java 27' })).toBeVisible();

  await page.goto('/dsa/queue');
  await expect(language(page, 'Java')).toBeChecked();
  await page.goto('/dsa/queue#python');
  await expect(language(page, 'Python')).toBeChecked();

  // Choosing a language isn't a step to go back through.
  await language(page, 'TypeScript').check({ force: true });
  await expect(page).toHaveURL(/\/dsa\/queue#typescript$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/dsa\/queue$/);
});

test('keeps the section being read in its place when the page opens in another language', async ({
  page,
}) => {
  await page.goto('/dsa/stack#java');
  await language(page, 'TypeScript').check({ force: true });
  await language(page, 'Java').check({ force: true });

  const release = await holdScripts(page);
  await page.goto('/dsa/queue', { waitUntil: 'commit' });
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await stylesAndFonts(page);
  const section = page.locator('#section-explain');
  await section.evaluate((heading) => {
    scrollTo(0, scrollY + heading.getBoundingClientRect().top - 150);
  });
  const topOf = async () => (await section.boundingBox())?.y ?? NaN;
  const before = await topOf();

  release();
  await expect(language(page, 'Java')).toBeChecked();
  await expect.poll(async () => Math.abs((await topOf()) - before)).toBeLessThan(2);
});

for (const [old, now, title] of [
  ['/#/dsa/hash-map', '/dsa/hash-map', 'Hash maps'],
  ['/#/dsa/hash-map/java', '/dsa/hash-map#java', 'Hash maps'],
  ['/#/big-o/memory/python', '/big-o/memory#python', 'Space complexity'],
  ['/#/dsa/memory', '/big-o/memory', 'Space complexity'],
] as const) {
  test(`sends the old link ${old} on to the page`, async ({ page, baseURL }) => {
    await page.goto('/#/bugs');
    await page.goto(old);
    await expect(page).toHaveURL(`${baseURL}${now}`);
    await expect(heading(page)).toHaveText(title);
    // The old address leaves no step, or Back would send the reader here again.
    await page.goBack();
    await expect(page).toHaveURL(/\/#\/bugs$/);
  });
}

test('goes from the list to a page and back, in one language', async ({ page }) => {
  await page.goto('/#/dsa/java');
  await page.getByRole('link', { name: /^Tries/ }).click();
  await expect(page).toHaveURL(/\/dsa\/trie#java$/);
  await expect(language(page, 'Java')).toBeChecked();
  await page.getByRole('link', { name: '← Data structures and algorithms' }).click();
  await expect(heading(page)).toHaveText('Data structures and algorithms in Java');
});

test('answers 404 for a topic that doesn’t exist, and leads to the list', async ({ page }) => {
  for (const address of ['/dsa/pancake', '/dsa/java', '/big-o/pancake']) {
    const response = await page.goto(address);
    expect(response?.status(), address).toBe(404);
    await expect(page.getByText(/^There’s no page called/)).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'Big O', exact: true })).toBeVisible();
});
