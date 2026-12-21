/**
 * @fileoverview Facts about danger that more than one NPC tells the player,
 * derived from config so every NPC stays correct when the config changes.
 *
 * @module dialogue/danger-facts
 */

import { DANGER_CONFIG } from '@game/constants/danger.js';
import { starName } from '@game/utils/display-names.js';
import { getLocale } from '@i18n/index.js';

/**
 * The safe-zone systems as a list in the active language. Every other system
 * within DANGER_CONFIG.ZONES.dangerous.distanceThreshold LY of Sol is contested.
 * @returns {string}
 */
export function safeSystemNames() {
  return new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(
    DANGER_CONFIG.ZONES.safe.systems.map(starName)
  );
}
