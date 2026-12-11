/**
 * The one place game code reads the wall clock. Game rules must not depend
 * on it: it only seeds new games, stamps saves, busts the .dev cache and
 * spaces out the unexpected-error notice.
 *
 * @returns {number} Milliseconds since the epoch
 */
export function now() {
  return Date.now();
}
