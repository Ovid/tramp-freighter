/**
 * @fileoverview Holds the keyboard and the screen reader inside the ending,
 * which covers the map and the HUD without unmounting them.
 */

import { useRef } from 'react';

import { useFocusTrap } from '@hooks/useFocusTrap.js';

/**
 * @param {Object} props
 * @param {string} props.label
 * @param {import('react').ReactNode} props.children
 */
export function EndingScreen({ label, children }) {
  const ref = useRef(/** @type {HTMLDivElement|null} */ (null));
  useFocusTrap(ref);

  return (
    <div ref={ref} role="dialog" aria-modal="true" aria-label={label}>
      {children}
    </div>
  );
}
