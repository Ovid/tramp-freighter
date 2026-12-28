/** @fileoverview Fits the jump sound to the jump animation. */

import { playSound } from './index.js';
import { JUMP_THUMP_AT } from './recipes.js';

/**
 * Plays the jump sound so that its thump lands as the ship arrives or is lost.
 *
 * @template T
 * @param {number|null} arrival - seconds until the flight ends, or null when
 *   no flight is shown, which plays the thump alone at once
 * @param {() => Promise<T>} animate
 * @returns {Promise<T>}
 */
export async function withJumpSound(arrival, animate) {
  if (arrival === null) {
    // Never stopped: the animation returns at once and would cut it off
    playSound('thump');
    return animate();
  }
  const stop = playSound('jump', arrival - JUMP_THUMP_AT);
  try {
    return await animate();
  } finally {
    stop();
  }
}
