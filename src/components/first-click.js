/**
 * @fileoverview Keeps a double-click or a held Enter from pressing a button
 * the player never chose. The browser sends each click of a quick run to
 * whatever is under the pointer by then, and the first can have moved, closed,
 * or opened something.
 *
 * Importing this file is enough to drop a later click that lands on another
 * button, and every repeat of a held Enter. The exports are for what that can't
 * see: a button that must not act twice, a list that reuses one row's buttons
 * for the next, and a dialog's confirm button just beside the one that opened
 * it.
 */

import { DOUBLE_CLICK_MS, DOUBLE_TAP_SLOP_PX } from './ui-config.js';

/**
 * The button that may take the rest of the current run of clicks, or null.
 * @type {string|null}
 */
let runButton = null;

/** @type {MouseEvent|null} */
let lastClick = null;

const BUTTON_SELECTOR = 'button, a, input, [role="option"]';

/**
 * The control the last click pressed, and where it was then.
 * @type {{control: Element, rect: DOMRect}|null}
 */
let pressed = null;

/**
 * The buttons on the screen when the run began, each with what it acted on, the
 * first button it pressed, and the last other one it moved to.
 * @type {{buttons: Map<Element, string|null|undefined>, first: Element|null, movedTo: Element|null}}
 */
let run = { buttons: new Map(), first: null, movedTo: null };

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

/**
 * The control a click presses, or what it landed on if that is no control.
 *
 * @param {EventTarget|null} target
 * @returns {Element|null}
 */
function controlOf(target) {
  if (!(target instanceof Element)) return null;
  const control = target.closest(`${BUTTON_SELECTOR}, label`);
  // The browser follows a click on a label with one of its own on the control
  if (control instanceof HTMLLabelElement) return control.control ?? control;
  return control ?? target;
}

/**
 * What a button acts on, if its list says so in `data-click-item`. A list needs
 * to when React reuses its buttons, because the element stays the same while
 * the row or the reply behind it changes.
 *
 * @param {Element} control
 */
function itemOf(control) {
  return control.closest('[data-click-item]')?.getAttribute('data-click-item');
}

/**
 * Whether a quick click on `control` is the first of a run of its own. It is
 * when the run has only missed so far, on the map or bare background, and when
 * the run has already moved to `control` once, or a guard would refuse every
 * quick press there. It never is for a button that the run brought up, or whose
 * `data-click-item` the run has changed.
 *
 * @param {Element} control
 */
function startsRun(control) {
  return (
    run.buttons.has(control) &&
    run.buttons.get(control) === itemOf(control) &&
    (run.first === null || run.movedTo === control)
  );
}

/**
 * Whether a later click landed on `control` only because the one before it
 * changed the screen. A player can also move quickly from one button to its
 * neighbor, and then the first is still where it was, with the pointer off it.
 *
 * @param {MouseEvent} click
 * @param {Element} control
 */
function isStray(click, control) {
  if (!pressed || pressed.control === control) return false;
  if (!pressed.control.isConnected) return true;
  // The map, or bare background, is stray only when it brought up the button
  if (!pressed.control.matches(BUTTON_SELECTOR)) {
    return control.matches(BUTTON_SELECTOR) && !run.buttons.has(control);
  }
  const { rect } = pressed;
  const now = pressed.control.getBoundingClientRect();
  // Centers, because a button that grows under the pointer shrinks back after
  const moved =
    Math.abs(now.left + now.right - rect.left - rect.right) > 2 ||
    Math.abs(now.top + now.bottom - rect.top - rect.bottom) > 2;
  const onIt =
    click.clientX >= rect.left &&
    click.clientX <= rect.right &&
    click.clientY >= rect.top &&
    click.clientY <= rect.bottom;
  return moved || onIt;
}

// On window, so it comes before every handler
window.addEventListener(
  'click',
  (click) => {
    // A keyboard press, which belongs to no run
    if (click.detail === 0) return;
    const control = controlOf(click.target);
    const continues = continuesRun(click);
    lastClick = click;
    if (continues && control && isStray(click, control)) {
      laterClicks.add(click);
      click.stopPropagation();
      // Or the browser would still follow a link or send a form
      click.preventDefault();
      return;
    }
    if (continues && !(control && startsRun(control))) {
      laterClicks.add(click);
    } else {
      runButton = null;
      run = {
        buttons: new Map(
          [...document.querySelectorAll(BUTTON_SELECTOR)].map((button) => [
            button,
            itemOf(button),
          ])
        ),
        first: null,
        movedTo: null,
      };
    }
    if (control?.matches(BUTTON_SELECTOR)) {
      run.first ??= control;
      if (control !== run.first) run.movedTo = control;
    }
    pressed = control && { control, rect: control.getBoundingClientRect() };
  },
  { capture: true }
);

// A browser presses the focused button for every repeat of a held Enter. The
// first press can also have moved focus, to a dialog it opened, say.
window.addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Enter' || !event.repeat) return;
    event.preventDefault();
    // Or a dropdown, which handles its own keys, would open and close
    event.stopPropagation();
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
 * again. It ignores a later click if the run has removed the row it was acting
 * on, and the first one that crosses over from another button.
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
