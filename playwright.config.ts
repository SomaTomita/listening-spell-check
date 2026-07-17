import { defineConfig } from '@playwright/test';

export default defineConfig({
  // Required: without an explicit testDir, Playwright's default test match
  // scans the repo root and collects the Vitest *.test.ts files.
  testDir: './e2e',
  use: {
    baseURL: 'http://localhost:5173',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
