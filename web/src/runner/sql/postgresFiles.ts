/** What PGlite needs to start PostgreSQL, each compressed with gzip. */
export interface PostgresFiles {
  wasm: Blob;
  data: Blob;
  initdb: Blob;
}
