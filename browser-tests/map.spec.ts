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

  test('has styles the home page doesn’t download', async ({ request }) => {
    const homePage = await (await request.get('/')).text();
    const sheets = [...homePage.matchAll(/href="(\/assets\/[^"]+\.css)"/g)];
    const answers = await Promise.all(sheets.map(([, sheet = '']) => request.get(sheet)));
    const rules = (await Promise.all(answers.map((answer) => answer.text()))).join('\n');
    const styled = ['.button', '.galaxy-map', '.map-star', '.star-index', '.starlight'].filter(
      (name) => rules.includes(name),
    );
    // The button says that these are the site's own styles, and not an error page.
    expect(styled).toEqual(['.button']);
  });

  // The home page gets the map ready in the background, and somebody can open it before that's done.
  test('waits for its styles on a slow connection', async ({ page }) => {
    await page.route(mapStyles, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1_500));
      await route.continue();
    });
    const script = page.waitForResponse('**/assets/BugHunt-*.js');
    await page.goto('/');
    await (await script).finished();
    const position = page.evaluate(positionOnceDrawn);
    await page.getByRole('link', { name: 'Bug Hunt' }).first().click();
    expect(await position).toBe('relative');
  });

  test('asks for its styles again when they didn’t arrive', async ({ page }) => {
    await page.route(mapStyles, (route) => route.abort(), { times: 1 });
    const failure = page.waitForEvent('requestfailed', (request) => /BugHunt/.test(request.url()));
    await page.goto('/');
    await failure;
    const position = page.evaluate(positionOnceDrawn);
    await page.getByRole('link', { name: 'Bug Hunt' }).first().click();
    expect(await position).toBe('relative');
  });
});

const mapStyles = '**/assets/BugHunt-*.css';

/** How the map is positioned the moment it's in the page. Without its styles that's `static`. */
function positionOnceDrawn(): Promise<string> {
  return new Promise((resolve) => {
    new MutationObserver((_, observer) => {
      const map = document.querySelector('.galaxy-map');
      if (!map) return;
      observer.disconnect();
      resolve(getComputedStyle(map).position);
    }).observe(document, { childList: true, subtree: true });
  });
}
