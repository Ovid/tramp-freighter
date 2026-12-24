/**
 * @fileoverview The base class of the state managers. It keeps a manager from
 * writing any state but its own.
 */

import { readOnlyView } from '@game/state/read-only-view.js';
import { devLog } from '@game/utils/dev-logger.js';

/**
 * An object made only of functions, such as dialogueApi, as opposed to data
 * such as starData.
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
 * hands back a read-only view of what it returns, so a manager can write only
 * its own slice, including the functions of an API object. Going by kind
 * rather than name, a reader called find* or check* is covered too.
 *
 * @template {object} C
 * @param {C} capabilities - As passed to a manager
 * @returns {C}
 */
function readOnlyResults(capabilities) {
  // Same keys, and each function returns a read-only view of the same type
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
 * Base class for game state managers
 *
 * Provides capability storage and logging utilities.
 * All managers receive a capability object at construction.
 *
 * Subclasses name their capability typedef in an extends tag, so
 * this.capabilities is typed without a class field (a field declared in a
 * subclass would run after super() and reset it to undefined).
 *
 * @template {object} [C=Record<string, unknown>]
 */
export class BaseManager {
  /**
   * Initialize base manager with capability object
   *
   * @param {C} capabilities - Injected capability object with read queries, write callbacks, and infrastructure.
   *   Its functions other than getOwnState return read-only views.
   */
  constructor(capabilities) {
    if (!capabilities) {
      throw new Error('BaseManager requires a capabilities object');
    }

    /** @type {C} */
    this.capabilities = /** @type {C} */ (readOnlyResults(capabilities));
  }

  /**
   * Log debug information (suppressed unless DEV_MODE is active)
   * @param {...unknown} args - Arguments to log
   */
  log(...args) {
    devLog(`[${this.constructor.name}]`, ...args);
  }

  /**
   * Report a fault the game recovered from, such as a save naming something
   * that no longer exists. Always printed; a dev-only note goes to log.
   * @param {...unknown} args - Arguments to log
   */
  warn(...args) {
    console.warn(`[${this.constructor.name}]`, ...args);
  }

  /**
   * Log error information (always logged, even in tests)
   * @param {...unknown} args - Arguments to log
   */
  error(...args) {
    console.error(`[${this.constructor.name}]`, ...args);
  }
}
