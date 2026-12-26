import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { addressOf, movedTo, routeAt } from '../../web/src/addresses/route.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));

// ESLint checks the links in code.
const links = globSync('{lessons,dsa,problems}/**/*.md', { cwd: root }).flatMap((file) =>
  [...readFileSync(root + file, 'utf8').matchAll(/\]\(([^)]*)\)/g)].map(([, href = '']) => ({
    file,
    href,
  })),
);

it('starts every link in a text from the root of the site', () => {
  const inside = links.filter(({ href }) => href.includes('#/'));
  expect(inside.length).toBeGreaterThan(0);
  expect(inside.filter(({ href }) => !href.startsWith('/#/'))).toEqual([]);
});

it('links to each page at its one address', () => {
  const inside = links.filter(({ href }) => href.startsWith('/'));
  expect(inside.length).toBeGreaterThan(0);
  const isTheOne = (href: string) => {
    const route = routeAt(href);
    return route.screen !== 'lost' && movedTo(href) === null && addressOf(route) === href;
  };
  expect(inside.filter(({ href }) => !isTheOne(href))).toEqual([]);
});
