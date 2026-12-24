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
const FALL_STEPS = (RAIN.seconds - RAIN.fadeSeconds) / RAIN.stepSeconds;

/**
 * Returns a function that stops the rain early, without calling `onDone`.
 * @param {HTMLCanvasElement} canvas
 * @param {() => void} onDone
 * @returns {() => void}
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
      row: -random.next() * RAIN.maxHeadStart * rows,
      speed:
        ((RAIN.minFall + random.next() * (RAIN.maxFall - RAIN.minFall)) *
          rows) /
        FALL_STEPS,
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
      const from = Math.floor(drop.row) + 1;
      drop.row += drop.speed;
      // On a tall view a drop passes several rows at a time
      for (let row = Math.max(from, 0); row <= drop.row; row += 1) {
        ctx.fillText(
          String.fromCharCode(
            RAIN.firstGlyph + Math.floor(random.next() * RAIN.glyphCount)
          ),
          column * RAIN.glyphPx,
          row * RAIN.glyphPx
        );
      }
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
    for (; steps * RAIN.stepSeconds <= seconds; steps += 1) {
      step(steps < FALL_STEPS);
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
