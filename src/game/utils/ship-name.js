/**
 * @fileoverview The rule for a ship name the player types. The naming dialog
 * and ShipManager both apply it, so the name shown is the name kept.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';
import { readName } from '@game/utils/captain-name.js';

/**
 * Returns the name without the space around it, the default name for a blank
 * one, or why it can't be used.
 *
 * @param {string} typed
 * @returns {ReturnType<typeof readName>}
 */
export function readShipName(typed) {
  const read = readName(typed, SHIP_CONFIG.MAX_NAME_LENGTH);
  return read.success && !read.name
    ? { success: true, name: SHIP_CONFIG.DEFAULT_NAME }
    : read;
}
