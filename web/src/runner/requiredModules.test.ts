import { expect, it } from 'vitest';
import { compile } from './compile.ts';
import { requiredModules } from './requiredModules.ts';

it('lists imports in order, whatever quotes they use', () => {
  const code = compile(
    'main.ts',
    `import { a } from './a.ts';
     import type { Hidden } from './types.ts';
     import "./b.ts";
     export * from './c.ts';
     const d = await import('./d.ts');
     console.log(a, d);`,
  );
  expect(requiredModules(code)).toEqual(['./a.ts', './b.ts', './c.ts', './d.ts']);
});

it.each([
  "// require('missing')",
  "/* require('missing') */",
  `console.log("require('missing')");`,
  "console.log(`require('missing')`);",
  "loader.require('missing');",
  'require(name);',
])('leaves out what only looks like an import: %s', (code) => {
  expect(requiredModules(code)).toEqual([]);
});
