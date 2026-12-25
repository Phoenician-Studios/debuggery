import { fileURLToPath } from 'node:url';
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Runs the API's tests in the Workers runtime, on a local database with the real migrations. */
export default defineConfig(async () => ({
  root: here('.'),
  plugins: [
    cloudflareTest({
      wrangler: { configPath: here('../wrangler.jsonc'), environment: 'dev' },
      miniflare: {
        bindings: {
          MIGRATIONS: await readD1Migrations(here('migrations')),
          GITHUB_CLIENT_ID: 'test-client',
          GITHUB_CLIENT_SECRET: 'test-secret',
          GOOGLE_CLIENT_ID: 'google-client',
          GOOGLE_CLIENT_SECRET: 'google-secret',
        },
      },
    }),
  ],
  test: {
    include: ['test/**/*.test.ts'],
    setupFiles: ['test/migrate.ts'],
  },
}));
