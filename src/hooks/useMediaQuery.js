/**
 * @fileoverview Reads CSS media queries, including the player's reduced-motion
 * setting.
 */

import { useEffect, useState } from 'react';

/** @param {string} query */
function safeMatchMedia(query) {
  try {
    return window.matchMedia(query);
  } catch {
    return null;
  }
}

/**
 * Live value of a CSS media query; follows changes mid-session. False where
 * the browser has no matchMedia.
 * @param {string} query - Keep it the same between renders: a new query's value
 *   is not read until it next changes
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => safeMatchMedia(query)?.matches ?? false
  );

  useEffect(() => {
    const mql = safeMatchMedia(query);
    if (!mql) return;
    /** @param {MediaQueryListEvent} e */
    const handler = (e) => setMatches(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}

export function useReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
