import { expect, type Page } from '@playwright/test';
import { signInPaths } from '../shared/signIn.ts';
import { expectNoAxeViolations, expectNoSidewaysScroll, test } from './site.ts';

/** CI has no secrets for GitHub or Google, so what's on offer is made up. */
async function offerBothWays(page: Page) {
  await page.route('/api/session', (route) =>
    route.fulfill({ json: { signInWith: ['github', 'google'], player: null } }),
  );
}

/**
 * Answers in GitHub's place that signing in didn't work, so a deployed site never sends the test to
 * GitHub, and nobody is ever signed in. The start and the way back are the site's own. The local API
 * has no GitHub app, so it doesn't ask GitHub and says by itself that it didn't work.
 */
async function answerForGitHub(page: Page) {
  await page.route(signInPaths.github, async (route) => {
    const response = await route.fetch({ maxRedirects: 0 });
    const next = new URL(response.headers()['location'] ?? '', route.request().url());
    if (next.host !== 'github.com') return route.fulfill({ response });

    const wayBack = new URL(next.searchParams.get('redirect_uri') ?? '');
    wayBack.searchParams.set('error', 'application_suspended');
    wayBack.searchParams.set('state', next.searchParams.get('state') ?? '');
    return route.fulfill({
      response,
      headers: { ...response.headers(), location: wayBack.toString() },
    });
  });
}

test('offers both ways to sign in from a dialog that works with the keyboard', async ({ page }) => {
  await offerBothWays(page);
  await page.goto('/lessons/java-arrays');
  const opener = page.getByRole('banner').getByRole('button', { name: 'Sign in' });
  const dialog = page.getByRole('dialog', { name: 'Create an account or sign in' });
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
    await answerForGitHub(page);
    await page.goto(address);
    await page.getByRole('banner').getByRole('button', { name: 'Sign in' }).click();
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
