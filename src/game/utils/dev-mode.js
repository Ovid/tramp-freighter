/** @fileoverview Decides whether developer tools are available. */

import { now } from '@game/utils/clock.js';

/** False until initDevMode() has run. */
export let DEV_MODE = false;

/**
 * Sets DEV_MODE, and resolves to it: true when a dev build can fetch a .dev file
 * (gitignored, at the repo root). Call this before rendering the app.
 *
 * Production builds never probe: what a host happens to serve at .dev must
 * not hand players the admin panel.
 *
 * @returns {Promise<boolean>}
 */
export async function initDevMode() {
  if (!import.meta.env.DEV) {
    DEV_MODE = false;
    return false;
  }
  try {
    // A cached answer would hide that .dev was added or deleted
    const url = `.dev?t=${now()}`;
    const response = await fetch(url, {
      cache: 'no-store',
    });

    // Vite's dev server may answer for a missing file with index.html and a 200
    const contentType = response.headers.get('content-type') || '';
    const isHtmlFallback = contentType.includes('text/html');

    DEV_MODE = response.ok && !isHtmlFallback;

    return DEV_MODE;
  } catch {
    DEV_MODE = false;
    return false;
  }
}

/**
 * Throws in a production build. For coordinator methods only the dev admin
 * panel needs: the panel is stripped from production, and this keeps the
 * method itself closed too.
 *
 * @param {string} method - Name of the refusing method, for the error
 */
export function requireDevBuild(method) {
  if (!import.meta.env.DEV) {
    throw new Error(`${method} is available only in development builds`);
  }
}
