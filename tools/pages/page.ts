/** Where the public finds the site. The dev site's pages name it too, so they never count as the original. */
export const siteUrl = 'https://debuggery.io';

export interface PageContents {
  /** The page's address, from the root of the site. It tells the app which page to take over. */
  address: string;
  title: string;
  description: string;
  /** What the app draws for this page. */
  body: string;
  /** Files the page needs that index.html doesn't have, as paths inside the build. */
  styles: readonly string[];
  scripts: readonly string[];
}

/** Fills the built index.html with a page of its own. */
export function writePage(indexHtml: string, page: PageContents): string {
  const title = escapeText(page.title);
  const description = escapeText(page.description);
  const url = siteUrl + page.address;
  const head = [
    `<link rel="canonical" href="${url}" />`,
    ...page.styles.map((file) => `<link rel="stylesheet" crossorigin href="/${file}">`),
    ...page.scripts.map((file) => `<link rel="modulepreload" crossorigin href="/${file}">`),
  ];
  const changes: Change[] = [
    [/<title>[^<]*<\/title>/g, `<title>${title}</title>`],
    changeMeta('name="description"', description),
    changeMeta('property="og:type"', 'article'),
    changeMeta('property="og:title"', title),
    changeMeta('property="og:description"', description),
    changeMeta('property="og:url"', url),
    [/(?=<\/head>)/g, `${head.join('\n    ')}\n  `],
    changeRoot(`<div id="root" data-page="${page.address}">${page.body}</div>`),
  ];
  return fillIn(indexHtml, changes);
}

/**
 * Fills the built index.html with the page for an address that doesn't exist. The app draws it again
 * instead of taking it over, because it can be at any address.
 */
export function writeLostPage(indexHtml: string, body: string): string {
  return fillIn(indexHtml, [
    [/<title>[^<]*<\/title>/g, '<title>Page not found · Debuggery</title>'],
    changeRoot(`<div id="root">${body}</div>`),
  ]);
}

/** A place in index.html, and what goes there instead. */
type Change = readonly [place: RegExp, text: string];

function changeMeta(name: string, content: string): Change {
  return [
    new RegExp(`<meta\\s+${name}\\s+content="[^"]*"\\s*/>`, 'g'),
    `<meta ${name} content="${content}" />`,
  ];
}

function changeRoot(root: string): Change {
  return [/<div id="root">[\s\S]*<\/div>(?=\s*<\/body>)/g, root];
}

function fillIn(indexHtml: string, changes: readonly Change[]): string {
  return changes.reduce((html, [place, text]) => replaceOnce(html, place, text), indexHtml);
}

function replaceOnce(html: string, place: RegExp, text: string): string {
  const { length } = [...html.matchAll(place)];
  if (length !== 1) throw new Error(`Expected ${place} once in index.html, not ${length} times`);
  // A function, because `$` means something in a replacement string.
  return html.replace(place, () => text);
}

/** The first paragraph of a page's text, which says what it's about, as plain text. */
export function firstParagraph(proseHtml: string): string {
  const [, paragraph] = /<p>([\s\S]*?)<\/p>/.exec(proseHtml) ?? [];
  if (!paragraph) throw new Error('A page has to open with a paragraph');
  return plainText(paragraph);
}

/** The first sentences of a text, as many as fit in this many characters, and always one. */
export function openingOf(text: string, length: number): string {
  const [first = '', ...others] = text.split(/(?<=[.!?])\s/);
  return others.reduce(
    ({ opening, isFull }, sentence) => {
      const longer = `${opening} ${sentence}`;
      return isFull || longer.length > length
        ? { opening, isFull: true }
        : { opening: longer, isFull };
    },
    { opening: first, isFull: false },
  ).opening;
}

/** What's between the tags. `writePage` escapes it again where that's needed. */
export function plainText(html: string): string {
  const text = html.split(/<[^>]*>/).join('');
  return unescapeText(text).replace(/\s+/g, ' ');
}

/** The list of pages that search engines read. */
export function writeSitemap(addresses: readonly string[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...addresses.map((address) => `  <url><loc>${siteUrl}${address}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeText(text: string): string {
  return text.replace(/[&<>"']/g, (character) => escapes[character as keyof typeof escapes]);
}

function unescapeText(html: string): string {
  return Object.entries(escapes)
    .toReversed()
    .reduce((text, [character, escaped]) => text.replaceAll(escaped, character), html);
}
