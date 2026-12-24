import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

// Use a preinstalled Chromium when there is one; otherwise Playwright's own.
const preinstalled = '/opt/pw-browsers/chromium';

export default defineConfig({
  testDir: 'games',
  testMatch: '**/*.spec.ts',
  // files run side by side, tests inside a file one after another
  workers: 3,
  use: {
    baseURL: 'http://localhost:4173',
    viewport: { width: 360, height: 740 },
    launchOptions: existsSync(preinstalled) ? { executablePath: preinstalled } : {},
  },
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173/trial/',
    reuseExistingServer: false,
  },
});
