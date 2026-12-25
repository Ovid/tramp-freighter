/**
 * @fileoverview A guard for buttons that act on a whole row of a list and
 * remove it. It doesn't debounce: separate clicks all count.
 */

/**
 * Returns a click handler that ignores the later clicks of a double-click. The
 * first click removes its row, which puts the next row's button under the
 * pointer, so the second would act on a row the player never chose.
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
