import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../', import.meta.url));

// ESLint checks the links in code.
it('starts every link in a lesson or topic from the root of the site', () => {
  const files = globSync('{lessons,dsa}/**/*.md', { cwd: root });
  const links = files.flatMap((file) =>
    [...readFileSync(root + file, 'utf8').matchAll(/\]\(([^)]*#\/[^)]*)\)/g)].map(
      ([, href = '']) => ({ file, href }),
    ),
  );
  expect(links.length).toBeGreaterThan(0);
  expect(links.filter(({ href }) => !href.startsWith('/#/'))).toEqual([]);
});
