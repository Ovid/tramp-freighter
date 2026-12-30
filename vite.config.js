/**
 * @fileoverview Vite configuration for the dev server and the production
 * build. Anything tests need too goes in shared-config.js.
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { codeMap } from './scripts/code-map-plugin.js';
import { aliases, css, define } from './shared-config.js';

/**
 * Adds a Content-Security-Policy meta tag to the built page: everything loads
 * from the page's own origin. A meta tag, not a header, because `make deploy`
 * copies files to a static host whose headers we don't control. Build only:
 * the dev server injects inline scripts and styles.
 * @type {import('vite').Plugin}
 */
const contentSecurityPolicy = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content:
          "default-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
      },
      injectTo: 'head-prepend',
    },
  ],
};

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), codeMap(), contentSecurityPolicy],
  define,
  css,
  resolve: {
    alias: aliases,
  },
  optimizeDeps: {
    // Without this, Vite also scans the station viewer's page and bundles its
    // three.js add-ons for the game.
    entries: ['index.html'],
    // Its export named "module.exports" is one esbuild refuses for Vite's
    // default browsers, which stops the dev server. It is already an ES
    // module, so it can be served as it is.
    exclude: ['js-tokens'],
  },
  server: {
    port: 5173,
    open: false,
    fs: {
      // dev-mode.js fetches the .dev marker from the project root
      allow: ['.'],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    // Vite would inline a small asset as a data: URL, which the
    // content-security-policy plugin blocks in the build but not in dev
    assetsInlineLimit: 0,
    // The app chunk loads once per session and is over Vite's default limit;
    // this one still flags real growth
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          three: ['three', 'three/examples/jsm/controls/OrbitControls.js'],
          intl: ['intl-messageformat'],
          // English alone: it is always needed. Each other language gets a
          // chunk of its own from its dynamic import, downloaded when used.
          locales: ['./src/i18n/locales/en/index.js'],
        },
      },
    },
  },
});
