/**
 * Draws the picture for link previews and the icons for home screens into web/public. Run it with
 * `pnpm images:draw` after a change to social-card.html, favicon.svg or the look of the home page.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('../../', import.meta.url));
const publicDir = `${root}web/public/`;
const favicon = readFileSync(`${publicDir}favicon.svg`, 'utf8');

/** The favicon's own background, to fill the corners it leaves open. */
const [, backgroundColor] = /<rect[^>]*fill="([^"]+)"/.exec(favicon) ?? [];
if (!backgroundColor) throw new Error('favicon.svg has no background');

const browser = await chromium.launch();
try {
  await drawSocialCard();
  await drawIcon({ file: 'icon-192.png', size: 192 });
  await drawIcon({ file: 'icon-512.png', size: 512 });
  // Phones cut these two into a shape of their own, so the star stays clear of the edge.
  await drawIcon({ file: 'icon-maskable-512.png', size: 512, isCutToShape: true });
  await drawIcon({ file: 'apple-touch-icon.png', size: 180, isCutToShape: true });
} finally {
  await browser.close();
}

async function drawSocialCard(): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(new URL('social-card.html', import.meta.url).href);
  await page.evaluate(() => document.fonts.ready);
  // The galaxy makes a PNG four times as big, and some apps skip a big picture.
  await page.screenshot({ path: `${publicDir}social-card.jpg`, quality: 88 });
  await page.close();
}

interface Icon {
  file: string;
  size: number;
  isCutToShape?: boolean;
}

async function drawIcon({ file, size, isCutToShape = false }: Icon): Promise<void> {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`
    <style>
      body { display: grid; place-items: center; height: 100vh; margin: 0; }
      svg { width: ${isCutToShape ? '80%' : '100%'}; }
      ${isCutToShape ? `body { background: ${backgroundColor}; }` : ''}
    </style>
    ${favicon}`);
  await page.screenshot({ path: `${publicDir}${file}`, omitBackground: true });
  await page.close();
}
