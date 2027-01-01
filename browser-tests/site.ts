import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test as base, type Page } from '@playwright/test';
import type { AxeResults } from 'axe-core';

const axeSource = readFileSync(
  createRequire(import.meta.url).resolve('axe-core/axe.min.js'),
  'utf8',
);

/** A test that also fails on an error nobody caught, or on anything `_headers` made the browser block. */
export const test = base.extend<{ pageErrors: string[]; canPlay: boolean }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', ({ message }) => errors.push(message));
      page.on('console', (message) => {
        if (message.text().includes('Content Security Policy')) errors.push(message.text());
      });
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
  canPlay: [
    async ({ page }, use) => {
      // debuggery.io asks for an account, and no test ever signs in there.
      if (process.env['SITE_URL']) {
        await page.route('/api/session', (route) =>
          route.fulfill({ json: { signInWith: [], player: null } }),
        );
      }
      await use(true);
    },
    { auto: true },
  ],
});

/** Text that's still fading in has less contrast than it will end up with. */
async function finishAnimations(): Promise<void> {
  const ending = document
    .getAnimations()
    .filter(({ effect }) => effect?.getComputedTiming().endTime !== Infinity);
  // One that's canceled, because its element went away, rejects.
  await Promise.allSettled(ending.map(({ finished }) => finished));
}

/**
 * Asks for less motion, so the map stands still. Without a graphics card, as in CI, drawing it over
 * and over takes all of the page's time, and one click can wait for half a minute. A test that opens
 * the map to check something else calls this first.
 */
export async function keepMapStill(page: Page): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
}

/** Nothing is wider than the screen. */
export async function expectNoSidewaysScroll(page: Page): Promise<void> {
  // A phone zooms out until everything fits, and `innerWidth` grows with that. `clientWidth` doesn't.
  const sideways = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(sideways).toBeLessThanOrEqual(0);
}

/** Unlike the component tests, this measures color contrast, because the page has been drawn. */
export async function expectNoAxeViolations(page: Page): Promise<void> {
  await page.evaluate(finishAnimations);
  await page.evaluate(axeSource);
  const { violations } = await page.evaluate<AxeResults>('axe.run()');
  expect(
    violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(', ')}`),
  ).toEqual([]);
}
