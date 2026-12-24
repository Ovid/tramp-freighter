/**
 * @fileoverview Vitest configuration for the main suite, with the coverage
 * floors `make all` enforces.
 */

import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { codeMap } from './scripts/code-map-plugin.js';
import { aliases, css, define } from './shared-config.js';

export default defineConfig({
  plugins: [react(), codeMap()],
  define,
  css,
  resolve: {
    alias: aliases,
  },
  test: {
    globals: true,
    // The no-internal-mocks lock scans only these; a test file it never
    // reads could mock our own modules unchecked
    include: ['tests/**/*.test.{js,jsx}'],
    // A stray .only would silently skip the rest of the suite
    allowOnly: false,
    environment: 'node',
    environmentMatchGlobs: [
      ['**/*.test.jsx', 'jsdom'],
      ['tests/unit/modal-dialog.test.js', 'jsdom'],
    ],
    setupFiles: './tests/setup.js',
    // Vitest skips CSS by default, and an unprocessed module returns the key
    // as written (class="statusItem"). Non-scoped keeps the kebab-case name
    // tests query by.
    css: {
      include: [/\.module\.css$/],
      modules: { classNameStrategy: 'non-scoped' },
    },
    exclude: [...configDefaults.exclude, '**/.worktrees/**'],
    coverage: {
      provider: 'istanbul',
      reporter: ['text', 'json', 'html'],
      include: ['src/**'],
      exclude: [
        'node_modules/',
        'tests/',
        '*.config.js',
        'dist/',
        'src/main.jsx',
        // Message catalogs hold no logic and are always 100%, which hid real
        // drops in the total; the i18n catalog tests check them instead
        'src/i18n/locales/**',
      ],
      // Floors about half a point under the measured coverage, so a drop
      // fails `make all`. Game state has its own floor, and Vitest leaves
      // files a glob matches out of the global figures
      thresholds: {
        statements: 94.1,
        branches: 89.7,
        functions: 93,
        lines: 94.9,
        'src/game/state/**': {
          statements: 98.2,
          branches: 94.2,
          functions: 99.3,
          lines: 98.7,
        },
      },
    },
    reporters: ['default'],
  },
});
