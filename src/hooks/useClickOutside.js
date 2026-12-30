/**
 * @fileoverview Closes a panel on Escape or on a click outside it, except a
 * click on something that works beside the panel.
 */

import { useEffect, useLayoutEffect, useRef } from 'react';

// Unlike data-panel, data-beside-panels doesn't stop Escape from closing the
// other panels
const WORKS_BESIDE_SELECTOR =
  '[data-panel], [data-beside-panels], [data-modal-overlay], [aria-modal="true"]';

/**
 * Calls `onClose` on Escape, and on a mousedown outside `ref` that isn't on
 * another panel, a dialog, or an element marked `data-beside-panels`. Escape
 * does nothing while a modal dialog is open; with several panels open, it
 * closes only the one holding focus.
 *
 * @param {{current: HTMLElement | null}} ref - The panel that clicks must land outside
 * @param {() => void} onClose
 * @param {boolean} [enabled]
 */
export function useClickOutside(ref, onClose, enabled = true) {
  const onCloseRef = useRef(onClose);
  // The caller may pass a new function each render, which must not re-subscribe
  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!enabled) return;

    /** @param {MouseEvent} e */
    const handleMouseDown = (e) => {
      // Mousedown on the document always lands on an element
      const target = /** @type {Element} */ (e.target);
      if (ref.current?.contains(target)) return;

      if (target.closest(WORKS_BESIDE_SELECTOR)) return;

      onCloseRef.current();
    };

    /** @param {KeyboardEvent} e */
    const handleKeyDown = (e) => {
      // A held key repeats after the dialog it closed is gone
      if (e.key === 'Escape' && !e.repeat) {
        if (document.querySelector('[data-modal-overlay]')) return;
        // Dialogs without an overlay (encounter panels) also own Escape
        if (document.querySelector('[aria-modal="true"]')) return;
        if (ref.current?.contains(document.activeElement)) {
          onCloseRef.current();
          return;
        }
        const panels = document.querySelectorAll(
          '[data-panel]:not(#camera-controls)'
        );
        const hasOtherPanel = [...panels].some((p) => p !== ref.current);
        if (!hasOtherPanel) {
          onCloseRef.current();
        }
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [ref, enabled]);
}
