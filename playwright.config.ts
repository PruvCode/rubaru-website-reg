import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/e2e',
  snapshotPathTemplate: '{testDir}/screenshots/{testFilePath}/{arg}{ext}',
  timeout: 180000,
  expect: { timeout: 10000 },
  fullyParallel: false,
  workers: 1,
  // One CI retry for gesture-timing tests on slow shared runners; retried passes are reported as flaky.
  retries: process.env.CI ? 1 : 0,
  // In CI each failure is also published as a GitHub annotation (readable without the logs).
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }],
    ...(process.env.CI ? [['github'] as [string]] : []),
  ],
  use: {
    baseURL: 'http://127.0.0.1:4322',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'node scripts/build-fixtures.mjs && node scripts/serve.mjs --test',
      url: 'http://127.0.0.1:4322',
      reuseExistingServer: !process.env.CI,
      timeout: 600000,
    },
    {
      command: 'node scripts/serve.mjs',
      url: 'http://127.0.0.1:4321',
      reuseExistingServer: !process.env.CI,
      timeout: 30000,
    },
  ],
});
