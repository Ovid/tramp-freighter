/**
 * @fileoverview Closes a panel on Escape or on a click outside it, except a
 * click on something that works beside the panel.
 */

import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * @param {{current: HTMLElement | null}} ref - The panel that clicks must land outside
 * @param {() => void} onClose
 * @param {boolean} [enabled]
 */
export function useClickOutside(ref, onClose, enabled = true) {
  const onCloseRef = useRef(onClose);
  // Keep the latest onClose without re-subscribing when the caller passes
  // a new function each render
  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!enabled) return;

    /** @param {MouseEvent} e */
    const handleMouseDown = (e) => {
      // Mousedown on the document always lands on an element
      const target = /** @type {Element} */ (e.target);
      // Click inside this panel — ignore
      if (ref.current?.contains(target)) return;

      // Click inside any other interactive zone — ignore
      if (target.closest('[data-panel]')) return;
      if (target.closest('#game-hud')) return;
      if (target.closest('[data-mobile-hud]')) return;
      if (target.closest('#camera-controls')) return;
      if (target.closest('#dev-admin-btn')) return;
      if (target.closest('[data-modal-overlay]')) return;
      // The tutorial explains the panel it sits beside
      if (target.closest('[data-tutorial]')) return;
      // Dismissing a toast shouldn't close the panel it floats over
      if (target.closest('[data-notifications]')) return;
      // aria-modal dialogs with no modal overlay or [data-panel] ancestor
      // (encounter panels, dev panel preview) unmount if we close on
      // mousedown, swallowing their button's click (issue #49). The jump
      // warning now has an overlay, but keep this guard for those dialogs.
      // Mirrors the Escape guard below.
      if (target.closest('[aria-modal="true"]')) return;

      onCloseRef.current();
    };

    /** @param {KeyboardEvent} e */
    const handleKeyDown = (e) => {
      // A held key repeats after the dialog it closed is gone
      if (e.key === 'Escape' && !e.repeat) {
        if (document.querySelector('[data-modal-overlay]')) return;
        // Dialogs without an overlay (encounter panels) also own Escape
        if (document.querySelector('[aria-modal="true"]')) return;
        // If focus is inside this panel, always allow close
        if (ref.current?.contains(document.activeElement)) {
          onCloseRef.current();
          return;
        }
        // Otherwise, only close if no other panels are in the DOM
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
