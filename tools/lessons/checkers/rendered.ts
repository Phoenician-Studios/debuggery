import { performCompilation } from '@angular/compiler-cli';
import { copyFile, mkdir, symlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { exec } from '../../levels/runners/exec.ts';
import { difference, type AnyExample, type Checker } from '../example.ts';
import { baseOptions, compile, describeDiagnostics } from '../typescript.ts';
import { brokenRulesOfReact } from './rulesOfReact.ts';
import { runTests } from './vitest.ts';

const supportDir = join(process.cwd(), 'tools/lessons/support');

interface Framework {
  extension: 'ts' | 'tsx';
  /** The file in tools/lessons/support that Node loads before the example. */
  setup: string;
  /** What Vitest loads from there before the tests of an example. It has a page already. */
  testSetup?: string;
  /** The file in its `page` folder that the hidden code of an example imports as `../page`. */
  page?: string;
  /** Writes JavaScript to `outDir` and returns what's wrong with the files, one line each. */
  compile: (files: readonly string[], options: ts.CompilerOptions) => string[];
  /** Returns the rules of the framework that a file breaks, one line each. */
  lint?: (path: string, code: string) => Promise<string[]>;
}

/**
 * Checks examples that draw on a page: compiles them, then runs each in Node with jsdom. One in
 * several files has a folder of its own, and runs its hidden code, or its tests when it has any.
 */
function checkRendered(framework: Framework): Checker<AnyExample> {
  const { extension, setup, testSetup, page, compile, lint = async () => [] } = framework;

  /** The files to write for an example, by their path in the scratch folder. */
  const filesOf = (example: AnyExample) =>
    'files' in example
      ? example.files.map(({ name, code }) => ({ path: `${example.name}/${name}`, code }))
      : [{ path: `${example.name}.${extension}`, code: `${example.code}\nexport {};` }];

  return async (examples, scratchDir) => {
    await writeFile(join(scratchDir, 'package.json'), '{ "type": "module" }');
    await symlink(join(process.cwd(), 'node_modules'), join(scratchDir, 'node_modules'));
    if (page) {
      await copyFile(join(supportDir, 'page', page), join(scratchDir, `page.${extension}`));
      for (const file of ['steps.ts', 'visitor.ts']) {
        await copyFile(join(supportDir, 'page', file), join(scratchDir, file));
      }
    }
    // The types of `toHaveTextContent` and the like, for the examples that are tests.
    const types = join(scratchDir, 'jest-dom.ts');
    await writeFile(types, "import '@testing-library/jest-dom/vitest';\n");
    const sources: string[] = [types];
    const broken: string[] = [];
    for (const example of examples) {
      await mkdir(join(scratchDir, example.name), { recursive: true });
      for (const { path, code } of filesOf(example)) {
        await writeFile(join(scratchDir, path), `${code}\n`);
        sources.push(join(scratchDir, path));
        const isCorrected = 'files' in example && example.isCorrected;
        if (!isCorrected) broken.push(...(await lint(path, code)));
      }
    }
    const outDir = join(scratchDir, 'out');
    const options = { ...baseOptions, rootDir: scratchDir, outDir };
    const mistakes = [...broken, ...compile(sources, options)];
    if (mistakes.length > 0) return mistakes;

    for (const example of examples) {
      const { name, output } = example;
      const tests = filesOf(example).filter(({ path }) => /\.(test|spec)\./.test(path));
      const isProject = 'files' in example;
      const printed =
        tests.length > 0
          ? await runTests(join(outDir, name), testSetup ? [join(supportDir, testSetup)] : [])
          : await run(join(outDir, isProject ? `${name}/hidden.js` : `${name}.js`));
      mistakes.push(...difference(name, printed, output));
    }
    return mistakes;

    async function run(file: string): Promise<string> {
      const loaded = ['imports.mjs', setup].flatMap((support) => [
        '--import',
        pathToFileURL(join(supportDir, support)).href,
      ]);
      // The clock that examples stop is experimental in Node, which would say so in their output.
      const flags = ['--disable-warning=ExperimentalWarning', ...loaded];
      return (await exec(process.execPath, [...flags, file], { cwd: scratchDir })).output;
    }
  };
}

export const checkReact = checkRendered({
  extension: 'tsx',
  setup: 'browser.mjs',
  page: 'react.tsx',
  compile: (files, options) => compile(files, { ...options, jsx: ts.JsxEmit.ReactJSX }),
  lint: brokenRulesOfReact,
});

/** Uses Angular's own compiler, so mistakes in a template are caught as well. */
export const checkAngular = checkRendered({
  extension: 'ts',
  setup: 'angular.mjs',
  testSetup: 'testBed.mjs',
  page: 'angular.ts',
  compile(files, options) {
    const strict = { ...options, strictTemplates: true };
    return describeDiagnostics(
      performCompilation({ rootNames: [...files], options: strict }).diagnostics,
    );
  },
});
