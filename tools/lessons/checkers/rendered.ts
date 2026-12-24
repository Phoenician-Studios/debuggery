import { performCompilation } from '@angular/compiler-cli';
import { symlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { exec } from '../../levels/runners/exec.ts';
import { difference, type Checker } from '../example.ts';
import { baseOptions, compile, describeDiagnostics } from '../typescript.ts';

interface Framework {
  extension: 'ts' | 'tsx';
  /** The file in tools/lessons/support that Node loads before the example. */
  setup: string;
  /** Writes JavaScript to `outDir` and returns what's wrong with the files, one line each. */
  compile: (files: readonly string[], outDir: string) => string[];
}

/** Checks examples that draw on a page: compiles them, then runs each in Node with jsdom. */
function checkRendered({ extension, setup, compile }: Framework): Checker {
  return async (examples, scratchDir) => {
    await writeFile(join(scratchDir, 'package.json'), '{ "type": "module" }');
    await symlink(join(process.cwd(), 'node_modules'), join(scratchDir, 'node_modules'));
    const sources = examples.map(({ name }) => join(scratchDir, `${name}.${extension}`));
    for (const [index, { code }] of examples.entries()) {
      await writeFile(sources[index] ?? '', `${code}\nexport {};\n`);
    }
    const outDir = join(scratchDir, 'out');
    const mistakes = compile(sources, outDir);
    if (mistakes.length > 0) return mistakes;

    const setupUrl = pathToFileURL(join(process.cwd(), 'tools/lessons/support', setup)).href;
    for (const { name, output } of examples) {
      const args = ['--import', setupUrl, join(outDir, `${name}.js`)];
      const run = await exec(process.execPath, args, { cwd: scratchDir });
      mistakes.push(...difference(name, run.output, output));
    }
    return mistakes;
  };
}

export const checkBrowser = checkRendered({
  extension: 'ts',
  setup: 'browser.mjs',
  compile: (files, outDir) => compile(files, { ...baseOptions, outDir }),
});

export const checkReact = checkRendered({
  extension: 'tsx',
  setup: 'browser.mjs',
  compile: (files, outDir) => compile(files, { ...baseOptions, jsx: ts.JsxEmit.ReactJSX, outDir }),
});

/** Uses Angular's own compiler, so mistakes in a template are caught as well. */
export const checkAngular = checkRendered({
  extension: 'ts',
  setup: 'angular.mjs',
  compile(files, outDir) {
    const options = { ...baseOptions, strictTemplates: true, outDir };
    return describeDiagnostics(performCompilation({ rootNames: [...files], options }).diagnostics);
  },
});
