import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { lessonHref } from '../../web/src/practice/practiceRoute.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));

// ESLint checks the links in code.
const links = globSync('{lessons,dsa}/**/*.md', { cwd: root }).flatMap((file) =>
  [...readFileSync(root + file, 'utf8').matchAll(/\]\(([^)]*)\)/g)].map(([, href = '']) => ({
    file,
    href,
  })),
);

it('starts every link in a lesson or topic from the root of the site', () => {
  const inside = links.filter(({ href }) => href.includes('#/'));
  expect(inside.length).toBeGreaterThan(0);
  expect(inside.filter(({ href }) => !href.startsWith('/#/'))).toEqual([]);
});

it('links to each lesson at its one address', () => {
  const toLessons = links.flatMap(({ file, href }) => {
    const [, id] = /lessons\/([a-z0-9-]+)$/.exec(href) ?? [];
    return id ? [{ file, href, address: lessonHref(id) }] : [];
  });
  expect(toLessons.length).toBeGreaterThan(0);
  expect(toLessons.filter(({ href, address }) => href !== address)).toEqual([]);
});
