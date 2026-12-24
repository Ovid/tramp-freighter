/** @fileoverview Game code's only access to the wall clock. */

/**
 * Milliseconds since the epoch. Game rules must not depend on it: it only seeds
 * new games, stamps saves, busts the .dev cache, and spaces out the
 * unexpected-error and save-failed notices.
 *
 * @returns {number}
 */
export function now() {
  return Date.now();
}

/**
 * Whether a notice last shown at `since` is still inside its cooldown at
 * `at`. A negative gap means the wall clock stepped back; ending the
 * cooldown there beats silencing the notice until the clock catches up.
 *
 * @param {number} since - When the notice was last shown
 * @param {number} at - The time to check
 * @param {number} cooldownMs
 * @returns {boolean}
 */
export function inCooldown(since, at, cooldownMs) {
  const elapsed = at - since;
  return elapsed >= 0 && elapsed < cooldownMs;
}
