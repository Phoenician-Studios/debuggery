import type { Plugin } from 'vite';
import { libraryFiles } from './libraryFiles.ts';

const moduleId = 'virtual:typescript-libs';
const resolvedId = `\0${moduleId}`;

/** Lets the browser import TypeScript's library declarations, which it can't read from disk. */
export function typescriptLibs(names: readonly string[]): Plugin {
  return {
    name: 'typescript-libs',
    resolveId: (id) => (id === moduleId ? resolvedId : undefined),
    load: (id) =>
      id === resolvedId ? `export default ${JSON.stringify(libraryFiles(names))};` : undefined,
  };
}
