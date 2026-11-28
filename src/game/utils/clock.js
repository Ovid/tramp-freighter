/**
 * The one place game code reads the wall clock. Game rules must not depend
 * on it: it only seeds new games, stamps saves and busts the .dev cache.
 *
 * @returns {number} Milliseconds since the epoch
 */
export function now() {
  return Date.now();
}
