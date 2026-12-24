import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

// Use a preinstalled Chromium when there is one; otherwise Playwright's own.
const preinstalled = '/opt/pw-browsers/chromium';

// Each working copy can use its own port, so several can test at once.
const port = Number(process.env.E2E_PORT ?? 4173);

export default defineConfig({
  testDir: '.',
  testMatch: ['games/**/*.spec.ts', 'home/**/*.spec.ts', 'server/**/*.spec.ts'],
  // globs match anywhere in the full path, so a checkout under /home would also match these
  testIgnore: 'scripts/**',
  // files run side by side, tests inside a file one after another
  workers: 3,
  use: {
    baseURL: `http://localhost:${port}`,
    viewport: { width: 360, height: 740 },
    launchOptions: existsSync(preinstalled) ? { executablePath: preinstalled } : {},
  },
  webServer: [
    {
      command: `npm run preview -- --port ${port} --strictPort`,
      url: `http://localhost:${port}/`,
      reuseExistingServer: false,
    },
    // the real Worker and its headers, on this computer (server/e2e)
    {
      command: `node scripts/dev-server.mjs --port ${port + 1000} --inspector-port ${port + 2000} --persist-to .wrangler/e2e-${port}`,
      url: `http://localhost:${port + 1000}/`,
      reuseExistingServer: false,
    },
  ],
});
