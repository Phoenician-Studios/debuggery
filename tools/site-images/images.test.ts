// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sampleBug } from '../../web/src/landing/sampleBug.ts';
import { siteUrl } from '../lesson-pages/page.ts';
import { sizeOf } from './sizeOf.ts';

const read = (path: string) => readFileSync(path, 'utf8');
const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');
const publicFile = (path: string) => readFileSync(`web/public${path}`);

const index = parse(read('web/index.html'));
const content = (name: string) =>
  index.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.getAttribute('content');
const href = (rel: string) => index.querySelector(`link[rel="${rel}"]`)?.getAttribute('href') ?? '';

const manifest = JSON.parse(read('web/public/manifest.webmanifest')) as {
  background_color: string;
  theme_color: string;
  icons: { src: string; sizes: string; purpose?: string }[];
};

describe('the picture in a link preview', () => {
  const address = content('og:image') ?? '';
  const picture = publicFile(address.replace(siteUrl, ''));

  it('is at a full address, because apps ask for it from elsewhere', () => {
    expect(address).toMatch(new RegExp(`^${siteUrl}/`));
  });

  it('has the size the page says', () => {
    expect(sizeOf(picture)).toBe(`${content('og:image:width')}x${content('og:image:height')}`);
  });

  it('is light enough for every app to show it', () => {
    expect(picture.length).toBeLessThan(300_000);
  });

  it('shows the bug that’s on the home page', () => {
    const card = parse(read('tools/site-images/social-card.html'));
    expect(card.querySelector('pre')?.textContent).toBe(sampleBug.file.lines.join('\n'));
    expect(sampleBug.report).toContain(card.querySelector('.card__bug p')?.textContent);
  });
});

describe('the icons', () => {
  it.each(manifest.icons)('$src has the size the manifest says', ({ src, sizes }) => {
    expect(sizeOf(publicFile(src))).toBe(sizes);
  });

  it('include one that a phone can cut to its own shape', () => {
    expect(manifest.icons.map(({ purpose }) => purpose)).toContain('maskable');
  });

  it('include the one an iPhone asks for', () => {
    expect(sizeOf(publicFile(href('apple-touch-icon')))).toBe('180x180');
  });

  it('are on the page', () => {
    expect(href('manifest')).toBe('/manifest.webmanifest');
    const icon = index.querySelector('link[rel="icon"][sizes]');
    expect(sizeOf(publicFile(icon?.getAttribute('href') ?? ''))).toBe(icon?.getAttribute('sizes'));
  });
});

it('uses the site’s own background everywhere', () => {
  const [, background] = /--space: (#\w+);/.exec(read('web/src/styles.css')) ?? [];
  expect(background).toBeDefined();
  expect(content('theme-color')).toBe(background);
  expect(manifest.theme_color).toBe(background);
  expect(manifest.background_color).toBe(background);
  expect(read('web/public/favicon.svg')).toContain(`fill="${background}"`);
});
