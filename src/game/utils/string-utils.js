/**
 * @fileoverview Text formatting that many screens share, such as credits,
 * percentages, and day counts.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';
import { t } from '@i18n/index.js';

/**
 * Returns the name the player typed without HTML tags, cut to MAX_NAME_LENGTH
 * and trimmed, or the default name if nothing is left.
 *
 * @param {string} name
 * @returns {string}
 */
export function sanitizeShipName(name) {
  if (!name || name.trim().length === 0) {
    return SHIP_CONFIG.DEFAULT_NAME;
  }

  // Trimmed last, because a removed tag or the cut can leave a space at an end
  const sanitized = name
    .replace(/<[^>]*>/g, '')
    .substring(0, SHIP_CONFIG.MAX_NAME_LENGTH)
    .trim();

  return sanitized || SHIP_CONFIG.DEFAULT_NAME;
}

/**
 * Returns `str` with its first letter in upper case; null and undefined become
 * ''.
 *
 * @param {string} str
 * @returns {string}
 */
export function capitalizeFirst(str) {
  if (!str || typeof str !== 'string') return String(str ?? '');
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * A number of days in the active language: "1 day", "3 days", "0 jour"
 *
 * @param {number} count
 * @returns {string}
 */
export function pluralizeDays(count) {
  return t('common.days', { count });
}

/**
 * How long an economic event has left, for display.
 *
 * @param {{endDay: number}|null} event
 * @param {number} currentDay
 * @returns {string|null} null when there is no event or it has ended
 */
export function eventTimeLeft(event, currentDay) {
  if (!event) return null;
  const daysLeft = event.endDay - currentDay;
  if (daysLeft < 0) return null;
  return t('game.ship.eventTimeLeft', { days: daysLeft });
}

/**
 * Returns a credit amount grouped as the active language writes it, with the
 * credit symbol on that language's side. A signed display puts its + or -
 * before the call and passes the absolute amount, so the sign never lands
 * between the symbol and the digits.
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatCredits(amount) {
  return t('common.credits', { amount });
}

/**
 * A credit amount as keyed text, for a message translated when it is drawn
 * so the amount follows a language switch with the rest of the line.
 *
 * @param {number} amount
 * @returns {{ key: 'common.credits', params: { amount: number } }}
 */
export function keyedCredits(amount) {
  return { key: 'common.credits', params: { amount } };
}

/**
 * A fraction as the whole-number percentage the player sees. Rounded here,
 * at the calculation layer, so `1 - 0.95` shows as 5 rather than
 * 5.000000000000004.
 *
 * @param {number} fraction - 0.05 for 5%
 * @returns {number}
 */
export function toPercent(fraction) {
  // + 0 turns -0 into 0: a message would print its sign, "-0%"
  return Math.round(fraction * 100) + 0;
}
