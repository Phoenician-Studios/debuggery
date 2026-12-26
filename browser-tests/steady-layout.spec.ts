import { expect } from '@playwright/test';
import { test } from './site.ts';

/** The pages with the most text that wraps, so the ones a new font moves the most. */
const pages = ['/problems/mailing-batches', '/lessons/arrays', '/dsa/queue', '/#/dsa'];

for (const address of pages) {
  test(`${address} holds still when its fonts arrive`, async ({ page }) => {
    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const { value } = entry as PerformanceEntry & { value: number };
          const { dataset } = document.documentElement;
          dataset['shift'] = String(Number(dataset['shift'] ?? 0) + value);
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    let letFontsArrive = () => {};
    const isTimeForFonts = new Promise<void>((resolve) => (letFontsArrive = resolve));
    await page.route('**/*.woff2', async (route) => {
      await isTimeForFonts;
      await route.continue();
    });

    await page.goto(address, { waitUntil: 'commit' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    letFontsArrive();
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() => page.evaluate(() => document.fonts.check('1rem "Hanken Grotesk Variable"')))
      .toBe(true);

    // The browser reports a move after it has drawn it.
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 100))),
    );

    // What Web Vitals calls good is under 0.1: https://web.dev/articles/cls
    const shift = await page.evaluate(() => Number(document.documentElement.dataset['shift'] ?? 0));
    expect(shift).toBeLessThan(0.1);
  });
}
