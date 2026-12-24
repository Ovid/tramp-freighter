/**
 * @fileoverview Code rain, falling once over the sphere as the viewer opens.
 * Purely for show: it takes no clicks, and reduced motion skips it.
 */

import { useEffect, useRef, useState } from 'react';

import { MS_PER_SECOND } from '@game/constants/game.js';
import { MATRIX_CONFIG } from '@game/render-config.js';
import { SeededRandom } from '@game/utils/seeded-random.js';
import { useReducedMotion } from '@hooks/useMediaQuery';

import styles from './CodeRain.module.css';

const RAIN = MATRIX_CONFIG.rain;

/**
 * Starts the rain.
 * @param {HTMLCanvasElement} canvas
 * @param {() => void} onDone
 * @returns {() => void} Stops it early
 */
function startRain(canvas, onDone) {
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.clientWidth;
  canvas.height = canvas.clientHeight;
  const random = new SeededRandom(RAIN.color);
  const rows = canvas.height / RAIN.glyphPx;
  const drops = Array.from(
    { length: Math.ceil(canvas.width / RAIN.glyphPx) },
    () => ({
      // Above the top, so that they don't all arrive together
      row: -random.next() * rows,
      speed: RAIN.minSpeed + random.next() * (RAIN.maxSpeed - RAIN.minSpeed),
    })
  );
  /** @type {number | null} */
  let startedAt = null;
  let steps = 0;

  /** @param {boolean} falling */
  const step = (falling) => {
    if (!ctx) return;
    // Rubs out part of what is there, leaving the sphere visible behind
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = RAIN.fade;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!falling) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = RAIN.color;
    ctx.font = `${RAIN.glyphPx}px monospace`;
    for (const [column, drop] of drops.entries()) {
      drop.row += drop.speed;
      ctx.fillText(
        String.fromCharCode(
          RAIN.firstGlyph + Math.floor(random.next() * RAIN.glyphCount)
        ),
        column * RAIN.glyphPx,
        Math.floor(drop.row) * RAIN.glyphPx
      );
    }
  };

  /** @param {number} now */
  const animate = (now) => {
    startedAt ??= now;
    const seconds = (now - startedAt) / MS_PER_SECOND;
    if (seconds >= RAIN.seconds) {
      onDone();
      return;
    }
    // By the clock, so it falls as fast on every screen
    if (seconds >= steps * RAIN.stepSeconds) {
      steps = Math.floor(seconds / RAIN.stepSeconds) + 1;
      step(seconds < RAIN.seconds - RAIN.fadeSeconds);
    }
    frame = requestAnimationFrame(animate);
  };
  let frame = requestAnimationFrame(animate);
  return () => cancelAnimationFrame(frame);
}

export function CodeRain() {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef(/** @type {HTMLCanvasElement | null} */ (null));
  const [done, setDone] = useState(false);
  const falling = !done && !reducedMotion;

  useEffect(() => {
    if (!falling || !canvasRef.current) return;
    return startRain(canvasRef.current, () => setDone(true));
  }, [falling]);

  return falling ? <canvas ref={canvasRef} className={styles.rain} /> : null;
}
