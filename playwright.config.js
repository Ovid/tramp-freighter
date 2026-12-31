/**
 * @fileoverview Playwright configuration for the browser suite in tests/e2e/,
 * which plays the production build. `npm run test:e2e` runs it; Vitest and
 * `make all` don't.
 */

import { defineConfig } from '@playwright/test';

const PORT = 4317;

export default defineConfig({
  testDir: 'tests/e2e',
  // Vitest collects *.test.js, so the two suites never run each other's files
  testMatch: '**/*.spec.js',
  outputDir: 'node_modules/.cache/playwright',
  // A stray .only would silently skip the rest of the suite
  forbidOnly: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Chromium itself, not Playwright's default headless shell, which has no
    // back/forward cache
    channel: 'chromium',
    locale: 'en-US',
    viewport: { width: 1280, height: 800 },
    // The map turns by itself otherwise, and a star would move from under a
    // click
    contextOptions: { reducedMotion: 'reduce' },
  },
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    port: PORT,
    // Someone else's server could be serving an older build
    reuseExistingServer: false,
  },
});
