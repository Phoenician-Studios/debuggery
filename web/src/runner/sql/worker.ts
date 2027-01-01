import { PGlite } from '@electric-sql/pglite';
import { executeQuery } from './executeQuery.ts';
import type { PostgresFiles } from './postgresFiles.ts';
import type { QueryRequest } from './queryRunner.ts';

let database: Promise<PGlite> | undefined;

/**
 * The Worker's side of `runQuery`. It's a file named `worker`, like the one that runs TypeScript,
 * because `_headers` finds both by that name and stops them from loading anything.
 */
self.addEventListener('message', ({ data: { project, postgres } }: MessageEvent<QueryRequest>) => {
  if (postgres) database = start(postgres);
  database
    ?.then((ready) => executeQuery(project, ready, (event) => self.postMessage(event)))
    // The page only hears about an error that nobody caught.
    .catch(reportError);
});

async function start({ wasm, data, initdb }: PostgresFiles): Promise<PGlite> {
  const [pgliteWasmModule, initdbWasmModule, fsBundle] = await Promise.all([
    WebAssembly.compile(await unpacked(wasm).arrayBuffer()),
    WebAssembly.compile(await unpacked(initdb).arrayBuffer()),
    unpacked(data).blob(),
  ]);
  return PGlite.create({ pgliteWasmModule, initdbWasmModule, fsBundle });
}

const unpacked = (file: Blob) =>
  new Response(file.stream().pipeThrough(new DecompressionStream('gzip')));
