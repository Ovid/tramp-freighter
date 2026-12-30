/**
 * @fileoverview Protects a screen that opens by itself, or under the pointer,
 * from clicks the player made before they could have read it.
 */

import { useLayoutEffect, useRef } from 'react';

import { DOUBLE_CLICK_MS } from '@components/ui-config.js';

import styles from './DoubleClickGuard.module.css';

/**
 * Drops a pointer click on a button, link, or canvas that comes too soon to be
 * deliberate: as the screen opens under the pointer, or as the second half of
 * a double-click, when the first half has put another choice in its place.
 * A canvas calls preventDefault() on a click that hit nothing, which is then
 * the first half of nothing.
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
    if (!(e.target instanceof Element)) return;
    if (!e.target.closest('button, a[href], canvas')) return;
    // Not detail > 1: a browser may restart that count when the element under
    // the pointer changes
    if (e.timeStamp - waitStart.current < DOUBLE_CLICK_MS) {
      e.stopPropagation();
      // Or the browser would still follow a link
      e.preventDefault();
      return;
    }
    // Only the canvas knows whether it was hit, so that waits for handleCanvasClick
    if (!e.target.closest('canvas')) waitStart.current = e.timeStamp;
  };

  /** @param {import('react').MouseEvent<HTMLElement>} e */
  const handleCanvasClick = (e) => {
    if (e.detail === 0 || e.defaultPrevented) return;
    if (e.target instanceof HTMLCanvasElement) waitStart.current = e.timeStamp;
  };

  return (
    <div
      className={styles.guard}
      role="presentation"
      onClickCapture={handleClick}
      onClick={handleCanvasClick}
    >
      {children}
    </div>
  );
}
