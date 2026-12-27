/**
 * @fileoverview The rule for a ship name the player types. The naming dialog
 * and ShipManager both apply it, so the name shown is the name kept.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';
import { VISIBLE } from '@game/utils/captain-name.js';

/**
 * Returns the name the player typed without HTML tags, cut to MAX_NAME_LENGTH
 * and trimmed, or '' if nothing visible is left.
 *
 * @param {string} name
 * @returns {string}
 */
export function cleanShipName(name) {
  // Trimmed last, because a removed tag or the cut can leave a space at an end
  const cleaned = name
    .replace(/<[^>]*>/g, '')
    .substring(0, SHIP_CONFIG.MAX_NAME_LENGTH)
    .trim();
  return VISIBLE.test(cleaned) ? cleaned : '';
}

/**
 * Returns what cleanShipName does, or the default name in place of ''.
 *
 * @param {string} name
 * @returns {string}
 */
export function sanitizeShipName(name) {
  return cleanShipName(name) || SHIP_CONFIG.DEFAULT_NAME;
}
