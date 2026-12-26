/**
 * @fileoverview The rule for a ship name the player types. The naming dialog
 * and ShipManager both apply it, so the name shown is the name kept.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';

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
