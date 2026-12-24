import { expect } from '@playwright/test';
import { test } from './site.ts';

test('the map names one incident, and the others under a mouse', async ({ page, isMobile }) => {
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
  for (const width of [1280, 820, 600]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.mouse.move(0, 0);
    await expect(name).toHaveCSS('opacity', '0');
    // The map keeps drifting, so Playwright would wait forever for a signal to stand still.
    const box = await other.locator('.signal-glyph').boundingBox();
    if (!box) throw new Error('The signal is not on the page.');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await expect(name).toHaveCSS('opacity', '1');
  }
});
