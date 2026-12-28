import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';
import { expect } from '@playwright/test';

test('changes a setting from the menu with the keyboard, and Learn follows it', async ({
  page,
}) => {
  await page.goto('/#/learn');
  // The page takes the focus once it's there, and a key pressed just before that would go to it.
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeFocused();
  const menu = page.getByRole('navigation', { name: 'Main' });
  await menu.getByRole('button', { name: 'More' }).press('Enter');
  await menu.getByRole('link', { name: 'Settings' }).press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Your account' })).toHaveCount(0);
  await expectNoSidewaysScroll(page);
  await expectNoAxeViolations(page);

  const depth = page.getByRole('group', { name: 'Depth' });
  await depth.getByRole('radio', { name: 'All' }).press('ArrowRight');
  await expect(depth.getByRole('radio', { name: 'Basics' })).toBeChecked();
  await page.goto('/#/learn');
  await expect(page.getByRole('radio', { name: 'Basics' })).toBeChecked();
});

test('follows a change in another tab', async ({ page, context }) => {
  await page.goto('/#/settings');
  const other = await context.newPage();
  await other.goto('/#/settings');
  // The radio button is out of sight behind its label.
  await other.getByText('Python', { exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Python' })).toBeChecked();
});
