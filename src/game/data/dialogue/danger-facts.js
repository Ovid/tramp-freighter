/**
 * @fileoverview Facts about danger that more than one NPC tells the player,
 * derived from config so every NPC stays correct when the config changes.
 *
 * @module dialogue/danger-facts
 */

import { DANGER_CONFIG } from '@game/constants.js';
import { STAR_DATA } from '@game/data/star-data.js';

/**
 * The safe-zone systems as an English list. Every other system within
 * DANGER_CONFIG.ZONES.dangerous.distanceThreshold LY of Sol is contested.
 */
export const SAFE_SYSTEM_NAMES = new Intl.ListFormat('en', {
  type: 'conjunction',
}).format(
  DANGER_CONFIG.ZONES.safe.systems.map((id) => {
    const star = STAR_DATA.find((s) => s.id === id);
    if (!star) {
      throw new Error(`Safe-zone system ${id} is not in STAR_DATA`);
    }
    return star.name;
  })
);
