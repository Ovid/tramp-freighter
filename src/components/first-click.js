/**
 * @fileoverview A guard for buttons that act on a whole row of a list and
 * remove it or move it. Quick clicks in one place count as one, and slower ones
 * each act.
 */

/**
 * Returns a click handler that ignores every quick click after the first. The
 * first takes its row away, which puts the next row's button under the pointer,
 * so another would act on a row the player never chose. It works only if that
 * button is guarded too.
 *
 * @param {() => void} action
 * @returns {(event: import('react').MouseEvent) => void}
 */
export function firstClickOnly(action) {
  // detail counts the clicks in a row, and is 0 for a keyboard press
  return (event) => {
    if (event.detail <= 1) action();
  };
}
