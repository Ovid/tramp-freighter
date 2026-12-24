/**
 * @fileoverview The base class of the state managers. It keeps a manager from
 * writing any state but its own.
 */

import { readOnlyView } from '@game/state/read-only-view.js';
import { devLog } from '@game/utils/dev-logger.js';

/**
 * Returns whether `cap` is an object made only of functions, such as
 * dialogueApi, as opposed to data such as starData.
 *
 * @param {unknown} cap
 * @returns {cap is Record<string, Function>}
 */
const isApi = (cap) =>
  typeof cap === 'object' &&
  cap !== null &&
  !Array.isArray(cap) &&
  Object.values(cap).every((member) => typeof member === 'function');

/**
 * Returns a copy of `capabilities` in which every function except getOwnState
 * hands back a read-only view of what it returns, including the functions of an
 * API object, so a manager can write only its own slice.
 *
 * @template {object} C
 * @param {C} capabilities
 * @returns {C}
 */
function readOnlyResults(capabilities) {
  // Object.fromEntries loses the type, but the keys and return types match C
  return /** @type {C} */ (
    Object.fromEntries(
      Object.entries(capabilities).map(([name, cap]) => [
        name,
        typeof cap === 'function' && name !== 'getOwnState'
          ? (/** @type {unknown[]} */ ...args) => readOnlyView(cap(...args))
          : isApi(cap)
            ? readOnlyResults(cap)
            : cap,
      ])
    )
  );
}

/**
 * Subclasses name their capability typedef in an extends tag, not a class
 * field, which would run after super() and reset this.capabilities to
 * undefined.
 *
 * @template {object} [C=Record<string, unknown>]
 */
export class BaseManager {
  /**
   * Throws without `capabilities`.
   *
   * @param {C} capabilities - Held so that every function but getOwnState
   *   returns a read-only view
   */
  constructor(capabilities) {
    if (!capabilities) {
      throw new Error('BaseManager requires a capabilities object');
    }

    /** @type {C} */
    this.capabilities = /** @type {C} */ (readOnlyResults(capabilities));
  }

  /**
   * Logs a debug note, only when DEV_MODE is active.
   * @param {...unknown} args
   */
  log(...args) {
    devLog(`[${this.constructor.name}]`, ...args);
  }

  /**
   * Reports a fault the game recovered from, such as a save naming something
   * the game doesn't have. Always printed; a dev-only note goes to log.
   * @param {...unknown} args
   */
  warn(...args) {
    console.warn(`[${this.constructor.name}]`, ...args);
  }

  /**
   * Logs an error, always, even in tests.
   * @param {...unknown} args
   */
  error(...args) {
    console.error(`[${this.constructor.name}]`, ...args);
  }
}
