/** @fileoverview Decides whether developer tools are available. */

import { now } from '@game/utils/clock.js';

/**
 * Development mode flag. Set once at startup by initDevMode().
 */
export let DEV_MODE = false;

/**
 * Enable dev mode when a dev build can fetch a .dev file (gitignored, at the
 * repo root).
 *
 * Production builds never probe: what a host happens to serve at .dev must
 * not hand players the admin panel. Call this before rendering the app.
 *
 * @returns {Promise<boolean>} True if dev mode is enabled
 */
export async function initDevMode() {
  if (!import.meta.env.DEV) {
    DEV_MODE = false;
    return false;
  }
  try {
    // Add cache-busting query parameter to ensure fresh check
    // This prevents browser from caching the .dev file existence check
    const url = `.dev?t=${now()}`;
    const response = await fetch(url, {
      cache: 'no-store',
    });

    // Check if response is actually the .dev file, not an HTML fallback
    // Vite's dev server might return index.html for 404s (SPA fallback)
    const contentType = response.headers.get('content-type') || '';
    const isHtmlFallback = contentType.includes('text/html');

    // Dev mode is enabled only if:
    // 1. Response is OK (200)
    // 2. Response is NOT an HTML fallback (which would indicate 404 with SPA fallback)
    DEV_MODE = response.ok && !isHtmlFallback;

    return DEV_MODE;
  } catch {
    // .dev file not found or fetch failed - dev mode disabled
    // This is expected in production and when .dev file doesn't exist
    DEV_MODE = false;
    return false;
  }
}

/**
 * Refuse in a production build. For coordinator methods only the dev admin
 * panel needs: the panel is stripped from production, and this keeps the
 * method itself closed too, whoever calls it.
 *
 * @param {string} method - Name of the refusing method, for the error
 */
export function requireDevBuild(method) {
  if (!import.meta.env.DEV) {
    throw new Error(`${method} is available only in development builds`);
  }
}
