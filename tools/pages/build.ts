/**
 * Writes the pages with an address of their own into the build, the sitemap that lists them, and the
 * page for an address that doesn't exist. `pnpm build` runs it after Vite. See
 * docs/adr/0037-lessons-have-pages-of-their-own.md, 0046-plain-addresses-and-real-404s.md and
 * 0047-one-module-for-addresses-and-pages-for-topics.md.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import type { BuiltPage } from '../../web/src/page-loading/builtPage.ts';
import { answersOn } from './answers.ts';
import { incidentPages } from './incidentPages.ts';
import { labPages } from './labPages.ts';
import { lessonPages } from './lessonPages.ts';
import { filesFor, manifestSchema } from './manifest.ts';
import { writeLostPage, writePage, writeSitemap } from './page.ts';
import { pathPages } from './pathPages.ts';
import { problemPages } from './problemPages.ts';
import { reviewPages } from './reviewPages.ts';
import { topicPages } from './topicPages.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = `${root}dist/`;

const manifest = manifestSchema.parse(
  JSON.parse(readFileSync(`${dist}.vite/manifest.json`, 'utf8')),
);
rmSync(`${dist}.vite`, { recursive: true });
const indexHtml = readFileSync(`${dist}index.html`, 'utf8');

// The pages come from the app's own components, which only Vite can load.
const vite = await createServer({
  configFile: `${root}vite.config.ts`,
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
});
try {
  const load = <T>(file: string) => vite.ssrLoadModule(file) as Promise<T>;
  const { App } = await load<typeof import('../../web/src/App.tsx')>('/src/App.tsx');
  const { LostScreen } = await load<typeof import('../../web/src/page-loading/LostScreen.tsx')>(
    '/src/page-loading/LostScreen.tsx',
  );
  const { openBuiltPage } =
    await load<typeof import('../../web/src/openBuiltPage.ts')>('/src/openBuiltPage.ts');
  const { fullTitle } =
    await load<typeof import('../../web/src/pageTitle.ts')>('/src/pageTitle.ts');

  const draw = (builtPage: BuiltPage) =>
    renderToString(createElement(StrictMode, null, createElement(App, { builtPage })));

  const pages = [
    ...(await lessonPages(load, manifest)),
    ...(await topicPages(load)),
    ...(await pathPages(load)),
    ...(await incidentPages(load)),
    ...(await reviewPages(load)),
    ...(await labPages(load)),
    ...(await problemPages(load)),
  ];
  const givenAway: string[] = [];
  for (const { address, title, description, modules, answers } of pages) {
    const file = `${dist}${address.slice(1)}.html`;
    mkdirSync(dirname(file), { recursive: true });
    const html = writePage(indexHtml, {
      address,
      title: fullTitle(title),
      description,
      body: draw(await openBuiltPage(address)),
      ...filesFor(manifest, modules, 'index.html'),
    });
    writeFileSync(file, html);
    if (answers) givenAway.push(...answersOn(html, answers).map((each) => `${address}: ${each}`));
  }
  if (givenAway.length > 0) {
    throw new Error(`These pages give an answer away:\n${givenAway.join('\n')}`);
  }
  const lostPage: BuiltPage = { address: '/404', render: () => createElement(LostScreen) };
  writeFileSync(`${dist}404.html`, writeLostPage(indexHtml, draw(lostPage)));
  writeFileSync(`${dist}sitemap.xml`, writeSitemap(['/', ...pages.map(({ address }) => address)]));
  console.log(`Wrote ${pages.length} pages`);
} finally {
  await vite.close();
}
