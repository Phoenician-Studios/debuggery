import { expect, type Page } from '@playwright/test';
import { test } from './site.ts';

/** Follows a link on the page and checks where it led. */
async function follow(page: Page, name: string | RegExp, address: string | RegExp): Promise<void> {
  await page.getByRole('main').getByRole('link', { name }).first().click();
  await expect(page).toHaveURL(address);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

test('follows links between pages without loading the site again', async ({ page }) => {
  let loads = 0;
  page.on('domcontentloaded', () => (loads += 1));

  await page.goto('/');
  await follow(page, /^Start with an easy bug/, /\/#\/bug-hunt\/[a-z-]+$/);

  await page.goto('/#/bugs?difficulty=easy');
  const list = page.url();
  await follow(page, /free shipping/i, /\/#\/bug-hunt\/free-shipping-zero$/);
  await page.goBack();
  await expect(page).toHaveURL(list);

  await page.goto('/#/lessons/arrays');
  await follow(page, 'Arrays in TypeScript', /\/#\/dsa\/dynamic-array\/typescript$/);
  await page.getByRole('contentinfo').getByRole('link', { name: 'Feedback' }).click();
  await expect(page).toHaveURL(/\/#\/feedback\/dsa\/dynamic-array\/typescript$/);
  await follow(page, /Back to where you were/, /\/#\/dsa\/dynamic-array\/typescript$/);

  for (const [list, item] of [
    ['/#/incidents', '/#/incidents/'],
    ['/#/problems', '/#/problems/'],
    ['/#/labs', '/#/blueprints/'],
  ] as const) {
    await page.goto(list);
    await page.getByRole('main').locator(`a[href^="${item}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${item}[a-z-]+$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }

  expect(loads).toBe(1);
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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Think like an engineer.');
});
