import { expect, type Page } from '@playwright/test';
import { test } from './site.ts';

/** Follows a link on the page and checks where it led. */
async function follow(page: Page, name: string | RegExp, address: string | RegExp): Promise<void> {
  await page.getByRole('main').getByRole('link', { name }).first().click();
  await expect(page).toHaveURL(address);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
}

test('follows links between pages without loading the site again', async ({ page }) => {
  let loads = 0;
  page.on('domcontentloaded', () => (loads += 1));

  await page.goto('/');
  await follow(page, /^Start with an easy bug/, /\/#\/bug-hunt\/[a-z-]+$/);

  await page.goto('/#/bugs?difficulty=easy');
  const list = page.url();
  await follow(page, /free shipping/i, /\/#\/bug-hunt\/still-paying-for-shipping$/);
  await page.goBack();
  await expect(page).toHaveURL(list);

  await page.goto('/#/dsa/python');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Feedback' }).click();
  await expect(page).toHaveURL(/\/#\/feedback\/dsa\/python$/);
  await follow(page, /Back to where you were/, /\/#\/dsa\/python$/);

  expect(loads).toBe(1);
});

test('opens a bug from an old link, and Back leaves it', async ({ page }) => {
  await page.goto('/#/bugs');
  await page.goto('/#/bug-hunt/coupon-regex-global');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every other coupon');
  await expect(page).toHaveURL(/\/#\/bug-hunt\/every-other-coupon$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/#\/bugs$/);
});

test('reads an address with something before the #, as other sites add to shared links', async ({
  page,
}) => {
  await page.goto('/?from=elsewhere#/bug-hunt/pagination-gap');
  await expect(page).toHaveTitle(/^(?!Debuggery$).+ · Debuggery$/);
  await page
    .getByRole('contentinfo')
    .or(page.getByRole('banner'))
    .getByRole('link')
    .first()
    .click();
  await expect(page).toHaveURL(/\/#\/$/);
  // A bug was open, so there's something to go on with.
  await expect(page.getByRole('link', { name: 'Continue where you left off' })).toBeVisible();
});
