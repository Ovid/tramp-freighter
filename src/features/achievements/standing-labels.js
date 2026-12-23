/**
 * @fileoverview Names for karma and faction standing in the achievements
 * dialog. The encounter panels use their own: faction names in
 * dangerDisplayUtils.js, and karma names in DistressCallPanel.jsx.
 */

import { ACHIEVEMENTS_CONFIG } from '@game/constants/narrative.js';
import { keyOf, t } from '@i18n/index.js';

/**
 * Get karma label from numeric value.
 *
 * Iterates KARMA_LABELS top-to-bottom; first entry where
 * karma >= entry.min wins. Falls back to 'Neutral'.
 *
 * @param {number} karma - Current karma value
 * @returns {string} Human-readable label
 */
export function getKarmaLabel(karma) {
  for (const entry of ACHIEVEMENTS_CONFIG.KARMA_LABELS) {
    if (karma >= entry.min) return t(keyOf('achievements.karma', entry.label));
  }
  return t('achievements.karma.neutral');
}

/**
 * Get faction standing label from numeric value.
 *
 * Iterates FACTION_LABELS top-to-bottom; first entry where
 * rep >= entry.min wins. Falls back to 'Neutral'.
 *
 * @param {number} rep - Current faction reputation value
 * @returns {string} Human-readable label
 */
export function getFactionLabel(rep) {
  for (const entry of ACHIEVEMENTS_CONFIG.FACTION_LABELS) {
    if (rep >= entry.min) {
      return t(keyOf('achievements.factionStanding', entry.label));
    }
  }
  return t('achievements.factionStanding.neutral');
}
