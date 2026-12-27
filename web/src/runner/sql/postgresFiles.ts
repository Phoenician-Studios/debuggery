import { addresses } from 'virtual:postgres';

export { megabytes } from 'virtual:postgres';

/** What PGlite needs to start PostgreSQL, each compressed with gzip. */
export interface PostgresFiles {
  wasm: Blob;
  data: Blob;
  initdb: Blob;
}

/** Only the page can do this. The Worker isn't allowed to make requests. */
export async function downloadPostgres(): Promise<PostgresFiles> {
  const [wasm, data, initdb] = await Promise.all([
    download(addresses.wasm),
    download(addresses.data),
    download(addresses.initdb),
  ]);
  return { wasm, data, initdb };
}

async function download(address: string): Promise<Blob> {
  const response = await fetch(address);
  if (!response.ok) throw new Error(`${address} answered ${response.status}`);
  return response.blob();
}
