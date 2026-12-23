/** @fileoverview Turns the game's day count into a calendar date. */

import { GAME_START_DATE } from '@game/constants/game.js';
import { t } from '@i18n/index.js';

/**
 * Converts a game day offset into a calendar date as the active language
 * writes it, such as "2167-06-20" in English and "20/06/2167" in French.
 * Day 0 = GAME_START_DATE. Handles month/year boundaries correctly.
 * @param {number} daysElapsed - Days since game start (may be fractional)
 * @returns {string}
 */
export function gameDayToDate(daysElapsed) {
  const start = new Date(GAME_START_DATE);
  start.setUTCDate(start.getUTCDate() + Math.floor(daysElapsed));
  // Parts as strings, so the message keeps their zero padding and no grouping
  const [year, month, day] = String(start.toISOString().split('T')[0]).split(
    '-'
  );
  return t('game.ship.date', { year, month, day });
}
