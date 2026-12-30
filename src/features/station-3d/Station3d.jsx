/**
 * @fileoverview Puts a station's 3D model where its painting goes. The painting
 * shows only when no model is coming. The shell imports this, so it must never import the renderer.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useMediaQuery, useReducedMotion } from '@hooks/useMediaQuery';

import { STATION_STACKED_BREAKPOINT_PX } from '@components/ui-config.js';

import { showStation } from './station-show.js';

import styles from './Station3d.module.css';

const STACKED_QUERY = `(max-width: ${STATION_STACKED_BREAKPOINT_PX}px)`;

/**
 * @param {object} props
 * @param {number} props.systemId
 * @param {boolean} props.covered - Something hides the whole of it
 * @param {import('react').ReactNode} props.children - The painting
 */
export function Station3d({ systemId, covered, children }) {
  const reducedMotion = useReducedMotion();
  /** @type {import('./station-framing.js').FrameShape} */
  const shape = useMediaQuery(STACKED_QUERY) ? 'phone' : 'desktop';
  const [showing, setShowing] = useState(false);
  const [goneFor, setGoneFor] = useState(/** @type {number | null} */ (null));
  const [onScreen, setOnScreen] = useState(true);
  const frameRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const stageRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const showRef = useRef(
    /** @type {ReturnType<typeof showStation> | null} */ (null)
  );
  const latest = useRef({ reducedMotion, shape });
  useLayoutEffect(() => {
    latest.current = { reducedMotion, shape };
  });

  useEffect(() => {
    const [stage, frame] = [stageRef.current, frameRef.current];
    if (!stage || !frame) return;
    const show = showStation({
      stage,
      frame,
      systemId,
      shape: latest.current.shape,
      isReducedMotion: () => latest.current.reducedMotion,
      onShowing: setShowing,
      onGone: () => setGoneFor(systemId),
    });
    showRef.current = show;
    const resized = new ResizeObserver(() => show.resize());
    resized.observe(stage);
    resized.observe(frame);
    const scrolled = new IntersectionObserver((entries) =>
      setOnScreen(entries.at(-1)?.isIntersecting ?? true)
    );
    scrolled.observe(stage);
    return () => {
      resized.disconnect();
      scrolled.disconnect();
      showRef.current = null;
      show.dispose();
    };
  }, [systemId]);

  useEffect(() => {
    showRef.current?.setVisible(onScreen && !covered);
  }, [systemId, onScreen, covered]);

  useEffect(() => {
    showRef.current?.setShape(shape);
  }, [shape]);

  let state = goneFor === systemId ? 'gone' : 'waiting';
  if (showing) state = 'showing';

  return (
    <div ref={frameRef} className={styles.frame} data-station-3d={state}>
      {children}
      <div ref={stageRef} className={styles.stage} aria-hidden="true" />
    </div>
  );
}
