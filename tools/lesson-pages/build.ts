/**
 * Writes a page into the build for every lesson, the sitemap that lists them, and the page for an
 * address that doesn't exist. `pnpm build` runs it after Vite. See
 * docs/adr/0037-lessons-have-pages-of-their-own.md and docs/adr/0044-plain-addresses-and-real-404s.md.
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';
import type { BuiltPage } from '../../web/src/builtPage.ts';
import { filesFor, manifestSchema, moduleOf } from './manifest.ts';
import { definitionIn, writeLostPage, writePage, writeSitemap } from './page.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const dist = `${root}dist/`;

const manifest = manifestSchema.parse(
  JSON.parse(readFileSync(`${dist}.vite/manifest.json`, 'utf8')),
);
rmSync(`${dist}.vite`, { recursive: true });
const indexHtml = readFileSync(`${dist}index.html`, 'utf8');
mkdirSync(`${dist}lessons`, { recursive: true });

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
  const { LostScreen } =
    await load<typeof import('../../web/src/LostScreen.tsx')>('/src/LostScreen.tsx');
  const { lessons } =
    await load<typeof import('../../web/src/lessons/catalog.ts')>('/src/lessons/catalog.ts');
  const { openBuiltLesson } = await load<
    typeof import('../../web/src/lessons/openBuiltLesson.tsx')
  >('/src/lessons/openBuiltLesson.tsx');
  const { loadLessonParts } = await load<typeof import('../../web/src/lessons/loadLessonParts.ts')>(
    '/src/lessons/loadLessonParts.ts',
  );
  const { experimentsIn } =
    await load<typeof import('../../web/src/lessons/lesson.ts')>('/src/lessons/lesson.ts');
  const { fullTitle } =
    await load<typeof import('../../web/src/pageTitle.ts')>('/src/pageTitle.ts');
  const { findTrack } =
    await load<typeof import('../../web/src/lessons/tracks.ts')>('/src/lessons/tracks.ts');

  const draw = (builtPage: BuiltPage) =>
    renderToString(createElement(StrictMode, null, createElement(App, { builtPage })));

  const addresses = ['/'];
  for (const lesson of lessons) {
    const parts = await loadLessonParts(lesson);
    const [opening] = parts;
    if (opening?.kind !== 'prose') throw new Error(`${lesson.id} has to open with text`);
    const builtPage = await openBuiltLesson(lesson.id);
    const page = writePage(indexHtml, {
      lessonId: lesson.id,
      address: builtPage.address,
      title: fullTitle(`${lesson.title} · ${findTrack(lesson.track).name}`),
      description: definitionIn(opening.html),
      body: draw(builtPage),
      ...filesFor(
        manifest,
        [
          'src/lessons/openBuiltLesson.tsx',
          `../lessons/${lesson.id}/lesson.md?parts`,
          ...experimentsIn(parts).map((name) => moduleOf(manifest, `src/experiments/${name}`)),
        ],
        'index.html',
      ),
    });
    writeFileSync(`${dist}${builtPage.address.slice(1)}.html`, page);
    addresses.push(builtPage.address);
  }
  const lostPage: BuiltPage = { address: '/404', render: () => createElement(LostScreen) };
  writeFileSync(`${dist}404.html`, writeLostPage(indexHtml, draw(lostPage)));
  writeFileSync(`${dist}sitemap.xml`, writeSitemap(addresses));
  console.log(`Wrote ${addresses.length - 1} lesson pages`);
} finally {
  await vite.close();
}
