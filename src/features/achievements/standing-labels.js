/**
 * @fileoverview Names for karma and faction standing in the achievements
 * dialog. The encounter panels use their own: faction tiers in
 * dangerDisplayUtils.js, and karma tiers in DistressCallPanel.jsx.
 */

import { ACHIEVEMENTS_CONFIG } from '@game/constants/narrative.js';
import { keyOf, t } from '@i18n/index.js';

/**
 * The karma label in the active language, or the neutral one for a value under
 * every entry in KARMA_LABELS.
 *
 * @param {number} karma
 * @returns {string}
 */
export function getKarmaLabel(karma) {
  for (const entry of ACHIEVEMENTS_CONFIG.KARMA_LABELS) {
    if (karma >= entry.min) return t(keyOf('achievements.karma', entry.label));
  }
  return t('achievements.karma.neutral');
}

/**
 * The standing label in the active language, or the neutral one for a value
 * under every entry in FACTION_LABELS.
 *
 * @param {number} rep
 * @returns {string}
 */
export function getFactionLabel(rep) {
  for (const entry of ACHIEVEMENTS_CONFIG.FACTION_LABELS) {
    if (rep >= entry.min) {
      return t(keyOf('achievements.factionStanding', entry.label));
    }
  }
  return t('achievements.factionStanding.neutral');
}
