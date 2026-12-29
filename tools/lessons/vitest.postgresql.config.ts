import { defineConfig } from 'vitest/config';

/** The tests that need a PostgreSQL server, which the other tests do without. */
export default defineConfig({
  test: { include: ['tools/lessons/**/*.postgresql.test.ts'] },
});
