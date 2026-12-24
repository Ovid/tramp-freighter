/**
 * @fileoverview Closes a panel on Escape or on a click outside it, except a
 * click on something that works beside the panel.
 */

import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * Calls `onClose` on Escape, and on a mousedown outside `ref` that isn't on
 * another panel, the HUD, the camera controls, the tutorial, the dev panel
 * button, a dialog, or a notice. Escape does nothing while a modal dialog is
 * open; with several panels open, it closes only the one holding focus.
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
      // The dev panel's preview is portaled outside it with no overlay or
      // [data-panel], so closing the panel on mousedown would unmount the
      // preview before its button's click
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
