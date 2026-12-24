/**
 * @fileoverview Keyboard focus for dialogs: held inside while one is open, and
 * handed back when it closes.
 */

import { useEffect } from 'react';

// Matches only focusable controls, so the casts below to HTMLElement hold
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Active traps, oldest first. Only the last one (the dialog on top) handles
// keys; one Escape or Tab must not reach every stacked dialog.
/** @type {Array<{current: HTMLElement | null}>} */
const trapStack = [];

/** @param {KeyboardEvent} event */
const dropHeldEnter = (event) => {
  if (event.key !== 'Enter') return;
  if (event.type === 'keydown' && event.repeat) event.preventDefault();
  else stopDroppingHeldEnter();
};

function stopDroppingHeldEnter() {
  document.removeEventListener('keydown', dropHeldEnter, true);
  document.removeEventListener('keyup', dropHeldEnter, true);
}

/**
 * A browser presses the focused button again for every repeat of a held
 * Enter. So when focus moves by itself, the key that moved it would press
 * whatever has focus now, and a dialog and its opener would take turns. This
 * drops the repeats until the key comes up or is pressed afresh.
 */
function startDroppingHeldEnter() {
  document.addEventListener('keydown', dropHeldEnter, true);
  document.addEventListener('keyup', dropHeldEnter, true);
}

/**
 * Whether `ref`'s trap is the topmost active one, so a dialog listening on
 * the document can ignore keys meant for a dialog stacked over it.
 *
 * @param {{current: HTMLElement | null}} ref - The dialog
 * @returns {boolean}
 */
export function isTopFocusTrap(ref) {
  return trapStack[trapStack.length - 1] === ref;
}

/**
 * Whether `element` may take focus by itself, as something that finishes
 * loading does. Not while a dialog that it isn't in is on top: the next key
 * is meant for that one.
 *
 * @param {HTMLElement} element
 * @returns {boolean}
 */
export function mayTakeFocus(element) {
  const top = trapStack[trapStack.length - 1]?.current;
  return !top || top.contains(element);
}

/**
 * Keeps keyboard focus inside a modal dialog. A backdrop only blocks the
 * pointer, so without this, Tab can reach (and Enter can press) controls
 * behind the dialog.
 *
 * On activation: remembers the focused element and focuses the dialog's
 * first focusable element. On deactivation or unmount: restores focus, or
 * moves it to #main-content when the original element is gone.
 *
 * @param {{current: HTMLElement | null}} ref - The dialog
 * @param {boolean} [active]
 */
export function useFocusTrap(ref, active = true) {
  useEffect(() => {
    if (!active || !ref.current) return;

    startDroppingHeldEnter();
    const previous = document.activeElement;
    /** @type {HTMLElement | null} */ (
      ref.current.querySelector(FOCUSABLE_SELECTOR)
    )?.focus();

    trapStack.push(ref);

    // Document-level so it still catches Tab after focus escapes, e.g. a
    // chained narrative event re-renders away the focused button.
    /** @param {KeyboardEvent} event */
    const handleKeyDown = (event) => {
      if (event.key !== 'Tab' || !ref.current || !isTopFocusTrap(ref)) return;
      const focusable = /** @type {NodeListOf<HTMLElement>} */ (
        ref.current.querySelectorAll(FOCUSABLE_SELECTOR)
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      // Null only in a document with no body, never while a dialog is open
      const focused = /** @type {Element} */ (document.activeElement);
      const inside = ref.current.contains(focused);
      // Position, not identity: focus can sit on an untabbable element (a
      // tabIndex -1 text block), and the browser's own move from there
      // leaves the dialog when no control lies beyond it in that direction.
      const atOrBeforeFirst = !(
        first.compareDocumentPosition(focused) &
        Node.DOCUMENT_POSITION_FOLLOWING
      );
      const atOrAfterLast = !(
        last.compareDocumentPosition(focused) & Node.DOCUMENT_POSITION_PRECEDING
      );

      if (event.shiftKey && (!inside || atOrBeforeFirst)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (!inside || atOrAfterLast)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      trapStack.splice(trapStack.lastIndexOf(ref), 1);
      restoreFocus(previous);
    };
  }, [ref, active]);
}

/**
 * Focuses `previous` if it is still on the page, else #main-content. The
 * opener is often unmounted by the closing action itself (Proceed closes the
 * panel that held the Jump button); this keeps focus off <body>.
 *
 * @param {Element | null} previous - document.activeElement when it opened
 */
export function restoreFocus(previous) {
  startDroppingHeldEnter();
  if (
    (previous instanceof HTMLElement || previous instanceof SVGElement) &&
    previous !== document.body &&
    previous.isConnected
  ) {
    previous.focus();
  } else {
    document.getElementById('main-content')?.focus();
  }
}
