import { expect } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { stylesAndFonts } from './takingOver.ts';

test('goes from one bug to the next and back, and straight to another', async ({ page }) => {
  await page.goto('/#/bugs');
  const links = page.locator('.level-list__rows').getByRole('link');
  await expect(links.first()).toBeVisible();
  const titles = await links.locator('.level-row__title').allTextContents();
  const [first = '', second = ''] = titles;
  const last = titles.at(-1) ?? '';
  const heading = (name: string) => page.getByRole('heading', { level: 1, name });

  await links.first().click();
  await expect(heading(first)).toBeFocused();
  const next = page.getByRole('link', { name: 'Next: ' });
  const nextLeft = (await next.boundingBox())?.x;
  await next.click();
  await expect(heading(second)).toBeFocused();
  // It hasn't moved, so it can be pressed again and again.
  expect((await next.boundingBox())?.x).toBe(nextLeft);
  await expectNoSidewaysScroll(page);

  // The bar comes right before the heading, so it's one step back on the keyboard.
  await page.keyboard.press('Shift+Tab');
  await expect(next).toBeFocused();
  await page.getByRole('link', { name: `Previous: ${first}` }).click();
  await expect(heading(first)).toBeFocused();

  const place = page.getByRole('button', { name: /show the list$/ });
  await place.click();
  const list = page.getByRole('dialog', { name: 'All bugs' });
  await expect(list.getByRole('link', { name: first })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(place).toBeFocused();

  await place.click();
  await list.getByRole('link', { name: last }).click();
  await expect(heading(last)).toBeFocused();
  await expect(list).toBeHidden();
  await expect(page.getByRole('link', { name: 'Next', exact: true })).toBeDisabled();
});

test('goes from one Problem to the next, which is a page of its own', async ({ page }) => {
  await page.goto('/problems/mailing-batches');
  const next = page.getByRole('link', { name: 'Next: ' });
  const nextLeft = (await next.boundingBox())?.x;
  const title = (await next.getAttribute('aria-label'))?.replace('Next: ', '');
  await next.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title ?? '');
  // The text of a new page is there before anything that decides where it goes.
  await stylesAndFonts(page);
  expect((await next.boundingBox())?.x).toBe(nextLeft);

  await page.getByRole('button', { name: /show the list$/ }).click();
  const list = page.getByRole('dialog', { name: 'All problems' });
  await list.getByRole('link', { name: 'Do the setup only once' }).click();
  await expect(page).toHaveURL(/\/problems\/connect-once$/);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title ?? '');
});

// axe takes a link that's scrolled out of sight for a broken skip link, so this list has to be short.
test('shows the whole list in a dialog that everyone can use', async ({ page }) => {
  await page.goto('/#/reviews');
  await page.getByRole('main').getByRole('listitem').getByRole('link').first().click();
  await page.getByRole('button', { name: /show the list$/ }).click();
  await expect(page.getByRole('dialog', { name: 'All code reviews' })).toBeVisible();
  await expectNoAxeViolations(page);
});
