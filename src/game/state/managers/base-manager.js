import { readOnlyView } from '@game/state/read-only-view.js';
import { devLog, devWarn } from '@game/utils/dev-logger.js';

/**
 * Returns a copy of `capabilities` in which every getter except getOwnState
 * hands back a read-only view, so a manager can write only its own slice.
 *
 * @param {Object} capabilities - As passed to a manager
 * @returns {Object}
 */
function readOnlyGetters(capabilities) {
  return Object.fromEntries(
    Object.entries(capabilities).map(([name, cap]) => [
      name,
      typeof cap === 'function' && /^get/.test(name) && name !== 'getOwnState'
        ? (...args) => readOnlyView(cap(...args))
        : cap,
    ])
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
 * @template [C=Object]
 */
export class BaseManager {
  /**
   * Initialize base manager with capability object
   *
   * @param {C} capabilities - Injected capability object with read queries, write callbacks, and infrastructure.
   *   Its getters other than getOwnState return read-only views.
   */
  constructor(capabilities) {
    if (!capabilities) {
      throw new Error('BaseManager requires a capabilities object');
    }

    /** @type {C} */
    this.capabilities = /** @type {C} */ (readOnlyGetters(capabilities));
  }

  /**
   * Validate state before operations (no-op in capability mode)
   *
   * Retained for backward compatibility with managers not yet migrated
   * to capability injection. Will be removed once all managers are migrated.
   */
  validateState() {
    // In capability mode, capabilities are always valid by construction
  }

  /**
   * Log debug information (suppressed unless DEV_MODE is active)
   * @param {...*} args - Arguments to log
   */
  log(...args) {
    devLog(`[${this.constructor.name}]`, ...args);
  }

  /**
   * Log warning information (suppressed unless DEV_MODE is active)
   * @param {...*} args - Arguments to log
   */
  warn(...args) {
    devWarn(`[${this.constructor.name}]`, ...args);
  }

  /**
   * Log error information (always logged, even in tests)
   * @param {...*} args - Arguments to log
   */
  error(...args) {
    console.error(`[${this.constructor.name}]`, ...args);
  }
}
