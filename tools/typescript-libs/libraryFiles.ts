import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import ts from 'typescript';

const libraryFolder = dirname(createRequire(import.meta.url).resolve('typescript'));
const reference = /^\/\/\/ <reference lib="([^"]+)" \/>/gm;

/** TypeScript's declarations for the given libraries and everything they build on, by file name. */
export function libraryFiles(names: readonly string[]): Record<string, string> {
  const files: Record<string, string> = {};
  const queue = names.map((name) => `lib.${name}.d.ts`);
  for (const fileName of queue) {
    if (files[fileName] !== undefined) continue;
    const text = readFileSync(join(libraryFolder, fileName), 'utf8');
    const references = [...text.matchAll(reference)];
    files[fileName] = [...references.map(([line]) => line), withoutComments(text)].join('\n');
    queue.push(...references.map(([, name]) => `lib.${name}.d.ts`));
  }
  return files;
}

/** The comments are documentation the editor doesn't show, and most of the download. */
function withoutComments(text: string): string {
  const source = ts.createSourceFile('lib.d.ts', text, ts.ScriptTarget.Latest);
  return ts.createPrinter({ removeComments: true }).printFile(source);
}
