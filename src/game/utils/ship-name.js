/**
 * @fileoverview The rule for a ship name the player types. The naming dialog
 * and ShipManager both apply it, so the name shown is the name kept.
 */

import { SHIP_CONFIG } from '@game/constants/ship.js';
import { readName } from '@game/utils/captain-name.js';

/**
 * Returns the name without HTML tags or the space around it, the default name
 * for a blank one, or why it can't be used. A long name is refused, not cut.
 *
 * @param {string} typed
 * @returns {ReturnType<typeof readName>}
 */
export function readShipName(typed) {
  const read = readName(
    typed.replace(/<[^>]*>/g, ''),
    SHIP_CONFIG.MAX_NAME_LENGTH
  );
  return read.success && !read.name
    ? { success: true, name: SHIP_CONFIG.DEFAULT_NAME }
    : read;
}
