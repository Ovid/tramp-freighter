/** @fileoverview Console logging that players never see. */

import { DEV_MODE } from '@game/utils/dev-mode.js';

/**
 * Log to console only when DEV_MODE is enabled (a dev build with a .dev file).
 * Drop-in replacement for console.log in production-facing code.
 *
 * Managers use BaseManager instead: its log is dev-only, and its warn and
 * error always print, for faults. Outside managers, devLog is for optional
 * debug output and console.warn/error for real problems.
 *
 * @param {...unknown} args - Arguments forwarded to console.log
 */
export function devLog(...args) {
  if (DEV_MODE) {
    console.log(...args);
  }
}

/**
 * Warn to console only when DEV_MODE is enabled (a dev build with a .dev file).
 * For informational warnings only — use console.warn directly for
 * genuine error conditions that should always be visible.
 *
 * @param {...unknown} args - Arguments forwarded to console.warn
 */
export function devWarn(...args) {
  if (DEV_MODE) {
    console.warn(...args);
  }
}
