/**
 * @fileoverview Protects encounter choices from clicks the player made before
 * they could have read them.
 */

import { useLayoutEffect, useRef } from 'react';

import { DOUBLE_CLICK_MS } from '@components/ui-config.js';

import styles from './DoubleClickGuard.module.css';

/**
 * Drops a pointer click on a button that comes too soon to be deliberate: as
 * the encounter opens under the pointer, or as the second half of a
 * double-click, when the first half has put another choice in its place.
 *
 * @param {{ children: import('react').ReactNode }} props
 */
export function DoubleClickGuard({ children }) {
  const waitStart = useRef(0);

  useLayoutEffect(() => {
    waitStart.current = performance.now();
  }, []);

  /** @param {import('react').MouseEvent<HTMLElement>} e */
  const handleClick = (e) => {
    // A click made with the keyboard has detail 0
    if (e.detail === 0) return;
    if (!(e.target instanceof Element && e.target.closest('button'))) return;
    // Not detail > 1: a browser may restart that count when the element under
    // the pointer changes
    if (e.timeStamp - waitStart.current < DOUBLE_CLICK_MS) {
      e.stopPropagation();
      return;
    }
    waitStart.current = e.timeStamp;
  };

  return (
    <div className={styles.guard} onClickCapture={handleClick}>
      {children}
    </div>
  );
}
