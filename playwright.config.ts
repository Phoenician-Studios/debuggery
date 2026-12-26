import { defineConfig, devices } from '@playwright/test';
import { adminList } from './browser-tests/localAdmins.ts';

/** The site to play. Without one, this serves the build in `dist/` with its API on this machine. */
const deployedSite = process.env['SITE_URL'];
const localSite = 'http://localhost:8787';

export default defineConfig({
  testDir: 'browser-tests',
  forbidOnly: Boolean(process.env['CI']),
  fullyParallel: true,
  // CI has no graphics card, so drawing the map takes it several seconds.
  timeout: 60_000,
  expect: { timeout: 20_000 },
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: deployedSite ?? localSite,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'phone', use: devices['Pixel 7'] },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  ...(!deployedSite && {
    webServer: {
      command: `pnpm preview:api --var ADMINS:${adminList}`,
      url: `${localSite}/api/health`,
      env: { CI: '1' },
      reuseExistingServer: !process.env['CI'],
    },
  }),
});
