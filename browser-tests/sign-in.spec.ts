import { expect, type Page } from '@playwright/test';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

/** CI has no secrets for GitHub or Google, so what's on offer is made up. */
async function offerBothWays(page: Page) {
  await page.route('/api/session', (route) =>
    route.fulfill({ json: { signInWith: ['github', 'google'], player: null } }),
  );
}

test('offers both ways to sign in from a dialog that works with the keyboard', async ({ page }) => {
  await offerBothWays(page);
  await page.goto('/lessons/java-arrays');
  const opener = page.getByRole('banner').getByRole('button', { name: 'Sign in' });
  const dialog = page.getByRole('dialog', { name: 'Sign in' });
  const github = dialog.getByRole('button', { name: 'Continue with GitHub' });
  const google = dialog.getByRole('button', { name: 'Continue with Google' });

  await opener.press('Enter');
  await expect(github).toBeFocused();
  // The browser gives a picture a size only once it has loaded.
  await expect(github.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
  await expect(google.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
  await expectNoAxeViolations(page);
  await expectNoSidewaysScroll(page);
  await page.keyboard.press('Tab');
  await expect(google).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

for (const address of [
  '/#/bugs?language=java',
  '/lessons/java-arrays',
  '/dsa/stack#java',
  '/incidents/charged-twice',
  '/reviews/renew-a-loan',
  '/labs/ticket-sale',
  '/problems/connect-once',
]) {
  test(`comes back to ${address}, and says so when signing in didn’t work`, async ({ page }) => {
    await offerBothWays(page);
    await page.goto(address);
    await page.getByRole('banner').getByRole('button', { name: 'Sign in' }).click();
    // The local API has no way to reach GitHub, so it sends the player straight back.
    await page.getByRole('button', { name: 'Continue with GitHub' }).click();

    await expect(page.getByText(/^Signing in didn’t work\./)).toBeVisible();
    await expect(page).toHaveURL(address);
    await expectNoAxeViolations(page);
    await page.getByRole('button', { name: 'Not now' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.reload();
    await expect(page.getByRole('banner').getByRole('button', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
}
