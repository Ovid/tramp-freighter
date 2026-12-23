/**
 * @fileoverview Vitest configuration for the main suite, with the coverage
 * floors `make all` enforces.
 */

import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { aliases, css, define } from './shared-config.js';

export default defineConfig({
  plugins: [react()],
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
      provider: 'v8',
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
        statements: 97.3,
        branches: 93,
        functions: 88.7,
        lines: 97.3,
        'src/game/state/**': {
          statements: 99,
          branches: 96.5,
          functions: 99,
          lines: 99,
        },
      },
    },
    reporters: ['default'],
  },
});
