import { expect } from '@playwright/test';
import { expectNoAxeViolations, test } from './site.ts';

test('offers both ways to sign in from a menu that works with the keyboard', async ({ page }) => {
  // CI has no secrets for GitHub or Google, so the answer is made up.
  await page.route('/api/session', (route) =>
    route.fulfill({ json: { signInWith: ['github', 'google'], player: null } }),
  );
  await page.goto('/lessons/java-arrays');
  const banner = page.getByRole('banner');
  const opener = banner.getByRole('button', { name: 'Sign in', exact: true });
  const github = banner.getByRole('button', { name: 'Sign in with GitHub' });
  const google = banner.getByRole('button', { name: 'Sign in with Google' });
  await expect(opener).toBeVisible();
  await expect(google).toBeHidden();

  await opener.press('Enter');
  await expect(google).toBeInViewport({ ratio: 1 });
  // The browser gives a picture a size only once it has loaded.
  await expect(google.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
  await expectNoAxeViolations(page);
  await page.keyboard.press('Tab');
  await expect(github).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(google).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(google).toBeHidden();
  await expect(opener).toBeFocused();
});
