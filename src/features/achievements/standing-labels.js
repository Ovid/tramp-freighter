import { ACHIEVEMENTS_CONFIG } from '@game/constants';
import { t } from '@i18n/index.js';

/** @typedef {import('@i18n/index.js').MessageKey} MessageKey */

/**
 * Message keys for the karma labels ACHIEVEMENTS_CONFIG gives each tier
 * @type {Record<string, MessageKey>}
 */
const KARMA_KEYS = {
  Saint: 'achievements.karma.saint',
  Virtuous: 'achievements.karma.virtuous',
  Decent: 'achievements.karma.decent',
  Neutral: 'achievements.karma.neutral',
  Shady: 'achievements.karma.shady',
  Ruthless: 'achievements.karma.ruthless',
  Villain: 'achievements.karma.villain',
};

/**
 * Message keys for the faction standing labels ACHIEVEMENTS_CONFIG gives
 * each tier
 * @type {Record<string, MessageKey>}
 */
const FACTION_STANDING_KEYS = {
  Allied: 'achievements.factionStanding.allied',
  Respected: 'achievements.factionStanding.respected',
  Favorable: 'achievements.factionStanding.favorable',
  Neutral: 'achievements.factionStanding.neutral',
  Suspicious: 'achievements.factionStanding.suspicious',
  Hostile: 'achievements.factionStanding.hostile',
  Enemy: 'achievements.factionStanding.enemy',
};

/**
 * A label in the active language, or as given if it has no message
 * @param {Record<string, MessageKey>} keys
 * @param {string} label - A label from ACHIEVEMENTS_CONFIG
 */
const labelText = (keys, label) => {
  const key = keys[label];
  return key ? t(key) : label;
};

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
    if (karma >= entry.min) return labelText(KARMA_KEYS, entry.label);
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
    if (rep >= entry.min) return labelText(FACTION_STANDING_KEYS, entry.label);
  }
  return t('achievements.factionStanding.neutral');
}
