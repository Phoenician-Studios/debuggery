import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { firstParagraph, openingOf, writeLostPage, writePage, writeSitemap } from './page.ts';

const page = {
  address: '/lessons/java-boxes',
  title: 'Boxes <T> & more · Java · Debuggery',
  description: 'A "box" costs $1.',
  body: '<main>Costs $& a box</main>',
  styles: ['assets/box.css'],
  scripts: ['assets/box.js'],
};

// Vite moves the script into the head.
const builtIndex = readFileSync('web/index.html', 'utf8').replace(
  /<script type="module".*<\/script>/,
  '',
);

describe('writePage', () => {
  const html = writePage(builtIndex, page);

  it('names the page for tabs, search engines and previews', () => {
    expect(html).toContain('<title>Boxes &lt;T&gt; &amp; more · Java · Debuggery</title>');
    expect(html).toContain('<meta name="description" content="A &quot;box&quot; costs $1." />');
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html).toContain('<meta property="og:title" content="Boxes &lt;T&gt; &amp; more');
    expect(html).toContain(
      '<link rel="canonical" href="https://debuggery.io/lessons/java-boxes" />',
    );
  });

  it('has each preview tag once, with the site’s picture', () => {
    const names = [...html.matchAll(/property="(og:[^"]+)"/g)].map(([, name]) => name);
    expect(names).toEqual([...new Set(names)]);
    expect(html).toContain('<meta property="og:type" content="article" />');
    expect(html).toContain('<meta property="og:description" content="A &quot;box&quot; costs $1."');
    expect(html).toContain(
      '<meta property="og:url" content="https://debuggery.io/lessons/java-boxes" />',
    );
    expect(html).toContain('<meta property="og:image" content="https://debuggery.io/');
  });

  it('puts the page where the app looks for it, in place of the waiting header', () => {
    expect(html).toContain(
      '<div id="root" data-page="/lessons/java-boxes"><main>Costs $& a box</main></div>',
    );
    expect(html).not.toContain('site-header--waiting');
    expect(html).not.toContain('needs JavaScript');
  });

  it('asks for the files that the page needs', () => {
    expect(html).toContain('<link rel="stylesheet" crossorigin href="/assets/box.css">');
    expect(html).toContain('<link rel="modulepreload" crossorigin href="/assets/box.js">');
  });

  it('stops when index.html has changed too much to fill in', () => {
    expect(() => writePage('<head></head>', page)).toThrow('once in index.html, not 0 times');
  });
});

it('writes the page for an address that doesn’t exist, for the app to draw again', () => {
  const html = writeLostPage(builtIndex, '<main>Page not found</main>');
  expect(html).toContain('<title>Page not found · Debuggery</title>');
  expect(html).toContain('<div id="root"><main>Page not found</main></div>');
  expect(html).not.toContain('needs JavaScript');
});

describe('firstParagraph', () => {
  it('is the first paragraph as plain text', () => {
    const html =
      '<blockquote>\n<p>A <strong>map</strong>\n in <code>List&lt;T&gt;</code> isn&#39;t &amp;lt;.</p>\n</blockquote>\n<p>More.</p>';
    expect(firstParagraph(html)).toBe("A map in List<T> isn't &lt;.");
  });

  it('refuses a page without one', () => {
    expect(() => firstParagraph('<h2>Boxes</h2>')).toThrow('open with a paragraph');
  });
});

describe('openingOf', () => {
  const report = 'The page froze. It did that at 9.30 too! Can we get a bigger server?';

  it.each([
    ['as many sentences as fit', 40, 'The page froze. It did that at 9.30 too!'],
    ['the first sentence, however long it is', 5, 'The page froze.'],
    ['a short text as it is', 200, report],
  ])('keeps %s', (_, length, opening) => {
    expect(openingOf(report, length)).toBe(opening);
  });
});

it('lists every page in the sitemap at the public address', () => {
  expect(writeSitemap(['/', '/lessons/java-boxes'])).toContain(
    '<url><loc>https://debuggery.io/lessons/java-boxes</loc></url>\n</urlset>',
  );
});
