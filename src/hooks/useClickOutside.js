import { useEffect, useLayoutEffect, useRef } from 'react';

export function useClickOutside(ref, onClose, enabled = true) {
  const onCloseRef = useRef(onClose);
  // Keep the latest onClose without re-subscribing when the caller passes
  // a new function each render
  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!enabled) return;

    const handleMouseDown = (e) => {
      // Click inside this panel — ignore
      if (ref.current?.contains(e.target)) return;

      // Click inside any other interactive zone — ignore
      if (e.target.closest('[data-panel]')) return;
      if (e.target.closest('#game-hud')) return;
      if (
        e.target.closest(
          '.mobile-hud-bar, .mobile-hud-expanded, .mobile-hud-backdrop'
        )
      )
        return;
      if (e.target.closest('#camera-controls')) return;
      if (e.target.closest('#dev-admin-btn')) return;
      if (e.target.closest('.modal-overlay')) return;
      // aria-modal dialogs with no .modal-overlay or [data-panel] ancestor
      // (encounter panels, dev panel preview) unmount if we close on
      // mousedown, swallowing their button's click (issue #49). The jump
      // warning now has an overlay, but keep this guard for those dialogs.
      // Mirrors the Escape guard below.
      if (e.target.closest('[aria-modal="true"]')) return;

      onCloseRef.current();
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (document.querySelector('.modal-overlay')) return;
        // Dialogs without an overlay (upgrade confirmation) also own Escape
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
