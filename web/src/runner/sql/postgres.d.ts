/** Built by `tools/postgres`. Where the site keeps PostgreSQL, and how much a player downloads. */
declare module 'virtual:postgres' {
  export const addresses: { wasm: string; data: string; initdb: string };
  export const megabytes: number;
}
