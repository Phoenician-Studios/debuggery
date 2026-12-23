import type { Plugin } from 'vite';
import { progressCatalog } from './progressCatalog.ts';

/** Adds the catalog to the build as a static file, where the API reads it. */
export function progressCatalogFile(repoRoot: string): Plugin {
  return {
    name: 'progress-catalog',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'progress-catalog.json',
        source: JSON.stringify(progressCatalog(repoRoot)),
      });
    },
  };
}
