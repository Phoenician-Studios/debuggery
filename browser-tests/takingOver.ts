import type { Page } from '@playwright/test';

export const scripts = '**/assets/*.js';

/**
 * Where each part of the page is, to compare before and after the app takes over. The lists of
 * sections and pages are left out, because on a wide screen they only appear then, in the margins. So is
 * what's inside an editor, which isn't the code that was there to read. Give a selector to compare
 * only what's in there.
 */
export function layout(page: Page, within = 'body') {
  return page.evaluate(
    (selector) =>
      [
        ...document.querySelectorAll(
          `${selector} :is(header, h1, h2, p, pre, li, .button, .editor-place, footer)`,
        ),
      ]
        .filter(
          (element) =>
            !element.closest('.contents, .track-nav') &&
            !element.parentElement?.closest('.editor-place'),
        )
        // The ways to sign in are in a menu that's closed, so they're nowhere on the page yet.
        .filter((element) => element.checkVisibility())
        .map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          // A pinned header keeps its place on the screen, and everything else its place on the page.
          const top = getComputedStyle(element).position === 'sticky' ? y : y + scrollY;
          const isEditor = element.matches('.editor-place');
          const seen = element.cloneNode(true) as Element;
          for (const unseen of seen.querySelectorAll('.visually-hidden')) unseen.remove();
          const text = isEditor ? 'editor' : seen.textContent.trim().slice(0, 30);
          return [text, ...[x, top, width, height].map(Math.round)].join(' ');
        }),
    within,
  );
}

/** Waits for the files that change how the page looks, whether the app is there or not. */
export async function stylesAndFonts(page: Page): Promise<void> {
  await page.waitForFunction(() =>
    [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].every(
      ({ sheet }) => sheet !== null,
    ),
  );
  // A stand-in is a font of the device's own, and no device has all of them.
  await page.evaluate(() =>
    Promise.all(
      [...document.fonts]
        .filter(({ family }) => !family.includes('Stand-in'))
        .map((font) => font.load()),
    ),
  );
}

/** Keeps the scripts back until the test lets them go, as a slow connection would. */
export async function holdScripts(page: Page): Promise<() => void> {
  let release: (() => void) | undefined;
  const released = new Promise((resolve) => (release = () => resolve(undefined)));
  await page.route(scripts, async (route) => {
    await released;
    await route.continue();
  });
  return () => release?.();
}
