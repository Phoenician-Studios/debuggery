import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import type { Plugin } from 'vite';

const moduleId = 'virtual:postgres';
const resolvedId = `\0${moduleId}`;

/** PGlite's own files, by the names that `PostgresFiles` gives them. */
const files = { wasm: 'pglite.wasm', data: 'pglite.data', initdb: 'initdb.wasm' };

const pglite = path.dirname(createRequire(import.meta.url).resolve('@electric-sql/pglite'));
const compressed = (file: string) => gzipSync(readFileSync(path.join(pglite, file)), { level: 9 });

/**
 * Puts PostgreSQL on the site, and gives the browser its addresses and its size. The files are
 * compressed here, because Cloudflare doesn't compress the largest kind of them.
 */
export function postgresFiles(): Plugin {
  let isBuild = false;
  return {
    name: 'postgres-files',
    configResolved: ({ command }) => void (isBuild = command === 'build'),
    resolveId: (id) => (id === moduleId ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return undefined;
      let bytes = 0;
      const addresses = Object.entries(files).map(([name, file]) => {
        const source = compressed(file);
        bytes += source.length;
        if (!isBuild) return `${name}: '${devPath(file)}'`;
        const asset = this.emitFile({ type: 'asset', name: `${file}.gz`, source });
        return `${name}: import.meta.ROLLUP_FILE_URL_${asset}`;
      });
      return [
        `export const addresses = { ${addresses.join(', ')} };`,
        `export const megabytes = ${(bytes / 1_000_000).toFixed(1)};`,
      ].join('\n');
    },
    /** The Worker's script brings the same files along, not compressed, and never asks for them. */
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        for (const name of Object.keys(bundle)) {
          if (/(pglite|initdb)-[^/]+\.(wasm|data)$/.test(name))
            Reflect.deleteProperty(bundle, name);
        }
      },
    },
    /** The dev server doesn't write files, so it answers for them. */
    configureServer({ middlewares }) {
      for (const file of Object.values(files)) {
        middlewares.use(devPath(file), (_request, response) => response.end(compressed(file)));
      }
    },
  };
}

const devPath = (file: string) => `/postgres/${file}.gz`;
