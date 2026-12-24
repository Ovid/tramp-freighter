/**
 * @fileoverview Lays out the code viewer: the sphere beside the text. While
 * source is open, the visitor can drag the line between them. The width lives
 * here, not in the viewer, so that a drag doesn't draw all the source again.
 */

import { useState } from 'react';

import { useT } from '@hooks/useLocale.js';

import { SOURCE_WIDTH } from '@components/ui-config.js';

import styles from './SplitView.module.css';

/** @param {number} percent */
const withinLimits = (percent) =>
  Math.min(SOURCE_WIDTH.MAX, Math.max(SOURCE_WIDTH.MIN, Math.round(percent)));

/**
 * @param {object} props
 * @param {boolean} props.reading - Whether the text is source, which adds a
 *   handle to set its width
 * @param {React.ReactNode} props.sphere
 * @param {React.ReactNode} props.text
 */
export function SplitView({ reading, sphere, text }) {
  const t = useT();
  const [percent, setPercent] = useState(SOURCE_WIDTH.INITIAL);

  /** @param {React.PointerEvent<HTMLElement>} event */
  const handlePointerMove = (event) => {
    const handle = event.currentTarget;
    const split = handle.closest('[data-split]');
    if (!split || !handle.hasPointerCapture(event.pointerId)) return;
    const { right, width } = split.getBoundingClientRect();
    setPercent(withinLimits(((right - event.clientX) / width) * 100));
  };

  /** @param {React.KeyboardEvent} event */
  const handleKeyDown = (event) => {
    const step =
      event.key === 'ArrowLeft'
        ? SOURCE_WIDTH.STEP
        : event.key === 'ArrowRight'
          ? -SOURCE_WIDTH.STEP
          : 0;
    if (step === 0) return;
    event.preventDefault();
    setPercent((now) => withinLimits(now + step));
  };

  return (
    <div
      className={`${styles.viewer} ${reading ? styles.reading : ''}`}
      style={
        /** @type {React.CSSProperties} */ ({ '--source-width': `${percent}%` })
      }
      data-split
    >
      {sphere}
      <div className={styles.text}>
        {reading && (
          // A separator that moves is a control, whatever the rules think
          // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
          <div
            className={styles.separator}
            role="separator"
            aria-label={t('matrix.source.width')}
            aria-orientation="vertical"
            aria-valuenow={percent}
            aria-valuemin={SOURCE_WIDTH.MIN}
            aria-valuemax={SOURCE_WIDTH.MAX}
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
            onPointerDown={(event) =>
              event.currentTarget.setPointerCapture(event.pointerId)
            }
            onPointerMove={handlePointerMove}
            onKeyDown={handleKeyDown}
          />
        )}
        {text}
      </div>
    </div>
  );
}
