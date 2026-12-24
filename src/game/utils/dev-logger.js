/** @fileoverview Console logging that players never see. */

import { DEV_MODE } from '@game/utils/dev-mode.js';

/**
 * Prints only when DEV_MODE is on, so real problems go to console.warn or
 * console.error instead. Managers use BaseManager's log, which is dev-only too,
 * and its warn and error, which always print.
 *
 * @param {...unknown} args
 */
export function devLog(...args) {
  if (DEV_MODE) {
    console.log(...args);
  }
}

/**
 * Warns only when DEV_MODE is on, so real problems go to console.warn instead.
 *
 * @param {...unknown} args
 */
export function devWarn(...args) {
  if (DEV_MODE) {
    console.warn(...args);
  }
}
