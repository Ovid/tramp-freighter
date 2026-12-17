import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { aliases, css, define } from './shared-config.js';

// https://vitejs.dev/config/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  define,
  css,
  resolve: {
    alias: aliases,
  },
  server: {
    port: 5173,
    open: false,
    fs: {
      // Allow serving .dev file from project root
      allow: ['.'],
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    // The app chunk loads once per session and is over the 500 kB default,
    // which warned on every build; this still flags real growth
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          three: ['three'],
          intl: ['intl-messageformat'],
          locales: [
            './src/i18n/locales/en/index.js',
            './src/i18n/locales/fr/index.js',
          ],
        },
      },
    },
  },
});
