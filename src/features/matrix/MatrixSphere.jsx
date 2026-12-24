/**
 * @fileoverview Puts the code sphere on the page and tells it where the
 * visitor is. A screen reader skips it: the panel holds everything on it.
 */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useT } from '@hooks/useLocale.js';
import { useReducedMotion } from '@hooks/useMediaQuery';

import { CodeRain } from './CodeRain.jsx';
import { regionKey } from './matrix-navigation.js';
import { createMatrixScene } from './matrix-scene.js';

import styles from './MatrixSphere.module.css';

/**
 * Shows a message in place of the sphere, for good, if it can't start or stops
 * drawing.
 *
 * @param {object} props
 * @param {Pick<import('virtual:code-map').CodeMap, 'files' | 'regions'>} props.map
 * @param {import('./matrix-navigation.js').Place} props.place
 * @param {(move: import('./matrix-navigation.js').Move) => void} props.onMove
 */
export function MatrixSphere({ map, place, onMove }) {
  const t = useT();
  const reducedMotion = useReducedMotion();
  const containerRef = useRef(/** @type {HTMLDivElement | null} */ (null));
  const sceneRef = useRef(
    /** @type {ReturnType<typeof createMatrixScene> | null} */ (null)
  );
  const [failed, setFailed] = useState(false);
  // The scene is built once, so it reads these through a ref
  const latest = useRef({ onMove, reducedMotion, t });
  useLayoutEffect(() => {
    latest.current = { onMove, reducedMotion, t };
  });

  useEffect(() => {
    const container = containerRef.current;
    // Also the cleanup after a failure: this runs again and builds nothing
    if (!container || failed) return;
    const giveUp = () => setFailed(true);
    /** @type {ReturnType<typeof createMatrixScene>} */
    let scene;
    try {
      scene = createMatrixScene(container, {
        map,
        regionName: (id) => latest.current.t(regionKey(id)),
        isReducedMotion: () => latest.current.reducedMotion,
        onPick: (move) => latest.current.onMove(move),
        onLost: giveUp,
      });
    } catch (error) {
      // Three.js logs a missing WebGL, but nothing would log a bug of ours
      console.error('The code sphere could not start:', error);
      giveUp();
      return;
    }
    sceneRef.current = scene;
    const observer = new ResizeObserver(() => scene.resize());
    observer.observe(container);
    return () => {
      observer.disconnect();
      sceneRef.current = null;
      scene.dispose();
    };
  }, [map, failed]);

  useEffect(() => {
    sceneRef.current?.show(place);
  }, [place]);

  // A language chosen in settings can finish downloading after this opens
  useEffect(() => {
    sceneRef.current?.relabel();
  }, [t]);

  return failed ? (
    <p className={styles.message} data-sphere-failed>
      {t('matrix.sphere.failed')}
    </p>
  ) : (
    <div className={styles.sphere} aria-hidden="true">
      <div ref={containerRef} className={styles.stage} />
      <CodeRain />
    </div>
  );
}
