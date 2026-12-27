import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { holdScripts, layout, stylesAndFonts } from './takingOver.ts';

const typescript = '/lessons/variables';
const java = '/lessons/java-variables';
const python = '/lessons/python-variables';
/** One page for all three, where only the code of the examples changes. */
const oneForAll = '/lessons/coupling';

const language = (page: Page, name: string) =>
  page.getByRole('radio', { name: new RegExp(`^${name}`) });

const choose = (page: Page, name: string) => language(page, name).check({ force: true });

const topOf = async (page: Page, heading: string) =>
  (await page.getByRole('heading', { name: heading }).boundingBox())?.y ?? NaN;

test('keeps the reader at the same section in another language', async ({ page }) => {
  await page.goto(typescript);
  await expect(language(page, 'TypeScript')).toBeChecked();
  await stylesAndFonts(page);
  await expect(page.getByText('The editor is still loading')).toHaveCount(0);
  await page.getByRole('heading', { name: 'Numbers' }).evaluate((heading) => {
    scrollTo(0, scrollY + heading.getBoundingClientRect().top - 150);
  });
  const before = await topOf(page, 'Numbers');

  for (const [name, address, own] of [
    ['Java', java, 'Integer.MAX_VALUE'],
    ['Python', python, 'floor division'],
    ['TypeScript', typescript, 'Number.MAX_SAFE_INTEGER'],
  ] as const) {
    await choose(page, name);
    await expect(page).toHaveURL(new RegExp(`${address}$`));
    await expect(page.getByText(own).first()).toBeVisible();
    await expect
      .poll(async () => Math.abs((await topOf(page, 'Numbers')) - before))
      .toBeLessThan(2);
  }
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);
});

test('leaves the page with Back, however often the language changed', async ({ page }) => {
  await page.goto('/#/bugs');
  await page.goto(typescript);
  let loads = 0;
  page.on('request', (request) => (loads += request.isNavigationRequest() ? 1 : 0));
  await choose(page, 'Java');
  await expect(page.getByText('wrapper class')).toBeVisible();
  await choose(page, 'Python');
  await expect(page.getByText('floor division')).toBeVisible();
  expect(loads).toBe(0);

  await page.reload();
  await expect(language(page, 'Python')).toBeChecked();
  await page.goBack();
  await expect(page).toHaveURL(/\/#\/bugs$/);
});

test('changes the language with the arrow keys', async ({ page }) => {
  await page.goto(typescript);
  await language(page, 'TypeScript').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('wrapper class')).toBeVisible();
  await expect(language(page, 'Java')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByText('floor division')).toBeVisible();
  await expect(language(page, 'Python')).toBeFocused();
});

test('shows a data structure in the language chosen on a lesson', async ({ page }) => {
  await page.goto(typescript);
  await choose(page, 'Java');
  await expect(page).toHaveURL(new RegExp(`${java}$`));
  await page.goto('/dsa/stack');
  await expect(language(page, 'Java')).toBeChecked();
  // The address of a lesson says which language it's in, so a link always shows what it promised.
  await page.goto(typescript);
  await expect(language(page, 'TypeScript')).toBeChecked();
});

test('still knows which lessons were read before they shared a page', async ({ page }) => {
  await page.goto('/#/bugs');
  await page.evaluate(() =>
    localStorage.setItem('debuggery.lessons.read', JSON.stringify(['java-variables'])),
  );
  await page.goto(typescript);
  await expect(page.getByRole('button', { name: 'Mark as read' })).toBeVisible();
  await choose(page, 'Java');
  await expect(page.getByText('You’ve read this one.')).toBeVisible();
});

test('changes only the code when the text is the same in every language', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const release = await holdScripts(page);
  await page.goto(oneForAll, { waitUntil: 'commit' });
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await stylesAndFonts(page);
  const before = await layout(page);
  release();
  await expect(language(page, 'TypeScript')).toBeChecked();
  await expect(page.getByText('The editor is still loading')).toHaveCount(0);
  expect(await layout(page)).toEqual(before);

  for (const [name, code] of [
    ['Java', 'record Rental'],
    ['Python', '@dataclass'],
    ['TypeScript', 'interface Rental'],
  ] as const) {
    await choose(page, name);
    await expect(page.getByText(code)).toBeVisible();
    await expect(page.getByText('Reminder: 300 euros')).toBeVisible();
    await expectNoSidewaysScroll(page);
    await expectNoAxeViolations(page);
  }
});

test('opens a lesson in the language that was used last', async ({ page }) => {
  await page.goto(oneForAll);
  await language(page, 'TypeScript').focus();
  await page.keyboard.press('ArrowRight');
  await expect(language(page, 'Java')).toBeFocused();
  await expect(page).toHaveURL(new RegExp(`${oneForAll}#java$`));

  await page.goto('/lessons/monoliths');
  const release = await holdScripts(page);
  await page.goto(oneForAll, { waitUntil: 'commit' });
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await stylesAndFonts(page);
  await page.getByRole('heading', { name: 'What belongs together' }).evaluate((heading) => {
    scrollTo(0, scrollY + heading.getBoundingClientRect().top - 150);
  });
  const before = await topOf(page, 'What belongs together');
  release();
  await expect(language(page, 'Java')).toBeChecked();
  await expect(page.getByText('record Rental')).toHaveCount(1);
  await expect
    .poll(async () => Math.abs((await topOf(page, 'What belongs together')) - before))
    .toBeLessThan(2);
});

test.describe('with scripts blocked', () => {
  test.use({ javaScriptEnabled: false });

  for (const [address, own, title] of [
    [typescript, 'type inference', 'JavaScript and TypeScript'],
    [java, 'wrapper class', 'Java'],
    [python, 'floor division', 'Python'],
  ] as const) {
    test(`shows ${address} in its own language`, async ({ page }) => {
      await page.goto(address);
      await expect(page).toHaveTitle(`Variables and types · ${title} · Debuggery`);
      await expect(page.getByText('is a name associated with a value')).toBeVisible();
      await expect(page.getByText(own).first()).toBeVisible();
      await expect(page.getByRole('radio')).toHaveCount(0);
    });
  }

  test('shows a lesson for every language in TypeScript', async ({ page }) => {
    await page.goto(`${oneForAll}#java`);
    await expect(page.getByText('interface Rental')).toBeVisible();
    await expect(page.getByRole('radio')).toHaveCount(0);
  });
});
