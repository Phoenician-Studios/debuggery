import { expect } from '@playwright/test';
import { test } from './site.ts';

test.describe('the map', () => {
  // With less motion the map stands still, so there's a signal to point at and little to draw.
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('names one incident, and the others under a mouse', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a phone has no mouse');
    await page.goto('/#/bug-hunt');
    const visibleNames = () =>
      page
        .locator('.map-signal__name')
        .evaluateAll(
          (names) => names.filter((name) => getComputedStyle(name).opacity === '1').length,
        );
    await expect.poll(visibleNames).toBe(1);

    const other = page.locator('.map-signal[data-next="false"]').first();
    const name = other.locator('.map-signal__name');
    for (const width of [1280, 600]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.mouse.move(0, 0);
      await expect(name).toHaveCSS('opacity', '0');
      await other.locator('.signal-glyph').hover();
      await expect(name).toHaveCSS('opacity', '1');
    }
  });
});
