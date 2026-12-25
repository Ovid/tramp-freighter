/**
 * @fileoverview Guards for buttons whose action moves other buttons, such as
 * removing a row of a list. The browser sends each click of a quick run to
 * whatever is under the pointer by then, so a later one can land on a button
 * the player never chose.
 */

import { DOUBLE_CLICK_MS, DOUBLE_TAP_SLOP_PX } from './ui-config.js';

/**
 * The button that may take the rest of the current run of clicks, or null.
 * @type {string|null}
 */
let runButton = null;

/** @type {MouseEvent|null} */
let lastClick = null;

/** @type {WeakSet<Event>} */
const laterClicks = new WeakSet();

/** @param {MouseEvent} click */
function continuesRun(click) {
  if (click.detail > 1) return true;
  // Safari and Firefox count every tap as a first click
  return (
    lastClick !== null &&
    click.timeStamp - lastClick.timeStamp < DOUBLE_CLICK_MS &&
    Math.hypot(
      click.clientX - lastClick.clientX,
      click.clientY - lastClick.clientY
    ) < DOUBLE_TAP_SLOP_PX
  );
}

// On window, so it sees a run that began on an unguarded button, and before
// any handler does
window.addEventListener(
  'click',
  (click) => {
    // A keyboard press, which belongs to no run
    if (click.detail === 0) return;
    if (continuesRun(click)) laterClicks.add(click);
    else runButton = null;
    lastClick = click;
  },
  { capture: true }
);

/**
 * Whether a click is the second or later of a run of quick clicks or taps in
 * one place. A keyboard press never is.
 *
 * @param {import('react').MouseEvent} click
 */
export function isLaterClick(click) {
  return laterClicks.has(click.nativeEvent);
}

/**
 * Returns a click handler for a button that acts once per run. It ignores a
 * later click even if the run began on another button.
 *
 * @param {() => void} action
 * @returns {(event: import('react').MouseEvent) => void}
 */
export function firstClickOnly(action) {
  return (event) => {
    if (!isLaterClick(event)) action();
  };
}

/**
 * Returns a click handler for a button that quick clicks may press again and
 * again. It ignores a later click if the run began on another button, or has
 * removed the row it was acting on.
 *
 * @param {string} button - The button and the thing it acts on, the same from
 *   one render to the next and unique on the screen
 * @param {boolean} removesRow - Whether this press removes the button's row
 * @param {() => void} action
 * @returns {(event: import('react').MouseEvent) => void}
 */
export function repeatClicks(button, removesRow, action) {
  return (event) => {
    if (isLaterClick(event) && runButton !== button) return;
    runButton = removesRow ? null : button;
    action();
  };
}
