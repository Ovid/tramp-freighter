/**
 * @fileoverview Tells a key pressed for the game from one pressed for an input
 * method, which Chinese and Japanese are typed with.
 */

import { IME_KEY_CODE } from './ui-config.js';

/**
 * True while the key belongs to the word being composed: Enter accepts it,
 * Escape cancels it, and the arrows choose among candidates.
 * @param {import('react').KeyboardEvent} e
 */
export function isComposing(e) {
  // Safari ends the composition before the keydown of the Enter that accepts
  // it, so there only the old key code tells
  return e.nativeEvent.isComposing || e.keyCode === IME_KEY_CODE;
}
