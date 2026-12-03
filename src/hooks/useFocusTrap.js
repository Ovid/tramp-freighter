import { useEffect } from 'react';

// Matches only focusable controls, so the casts below to HTMLElement hold
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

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

    const previous = document.activeElement;
    /** @type {HTMLElement | null} */ (
      ref.current.querySelector(FOCUSABLE_SELECTOR)
    )?.focus();

    // Document-level so it still catches Tab after focus escapes, e.g. a
    // chained narrative event re-renders away the focused button.
    // ponytail: assumes one trap at a time; nested traps would need a stack.
    /** @param {KeyboardEvent} event */
    const handleKeyDown = (event) => {
      if (event.key !== 'Tab' || !ref.current) return;
      const focusable = /** @type {NodeListOf<HTMLElement>} */ (
        ref.current.querySelectorAll(FOCUSABLE_SELECTOR)
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      // Null only in a document with no body, never while a dialog is open
      const active = /** @type {Element} */ (document.activeElement);
      const inside = ref.current.contains(active);
      // Position, not identity: focus can sit on an untabbable element (a
      // tabIndex -1 text block), and the browser's own move from there
      // leaves the dialog when no control lies beyond it in that direction.
      const atOrBeforeFirst = !(
        first.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_FOLLOWING
      );
      const atOrAfterLast = !(
        last.compareDocumentPosition(active) & Node.DOCUMENT_POSITION_PRECEDING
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
