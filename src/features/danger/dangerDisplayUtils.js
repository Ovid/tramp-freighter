import { KARMA_CONFIG, REPUTATION_BOUNDS } from '@game/constants';

/**
 * Get CSS class for karma value display.
 *
 * @param {number} karma - Current karma value
 * @returns {string} CSS class name
 */
export function getKarmaClass(karma = 0) {
  if (karma >= KARMA_CONFIG.DISPLAY_THRESHOLDS.SAINT) return 'very-good';
  if (karma >= KARMA_CONFIG.DISPLAY_THRESHOLDS.GOOD) return 'good';
  if (karma >= KARMA_CONFIG.DISPLAY_THRESHOLDS.BAD) return 'neutral';
  if (karma >= KARMA_CONFIG.DISPLAY_THRESHOLDS.VILLAIN) return 'bad';
  return 'very-bad';
}

const OUTLAW_TIER_LABELS = [
  'Family',
  'Trusted',
  'Friendly',
  'Warm',
  'Neutral',
  'Cold',
  'Hostile',
];

const AUTHORITY_TIER_LABELS = [
  'Exemplary',
  'Trusted',
  'Respected',
  'Good Standing',
  'Neutral',
  'Suspicious',
  'Wanted',
];

/**
 * Get reputation tier label for a faction reputation value.
 *
 * @param {number} reputation - Reputation value
 * @param {'outlaw'|'authority'} factionType - Faction type determines label set
 * @returns {string} Tier label
 */
// Highest first; labels[i] belongs to TIER_MINIMUMS[i], and the last label
// to anything below them all.
const TIER_MINIMUMS = [
  REPUTATION_BOUNDS.FAMILY_MIN,
  REPUTATION_BOUNDS.TRUSTED_MIN,
  REPUTATION_BOUNDS.FRIENDLY_MIN,
  REPUTATION_BOUNDS.WARM_MIN,
  REPUTATION_BOUNDS.NEUTRAL_MIN,
  REPUTATION_BOUNDS.COLD_MIN,
];

export function getReputationTier(reputation = 0, factionType = 'outlaw') {
  const labels =
    factionType === 'authority' ? AUTHORITY_TIER_LABELS : OUTLAW_TIER_LABELS;

  const tier = TIER_MINIMUMS.findIndex((min) => reputation >= min);
  return labels[tier === -1 ? TIER_MINIMUMS.length : tier];
}

/**
 * CSS class for a faction reputation value. Six steps only: the panels'
 * stylesheets have no .family rule, so 90+ shows in the trusted colour.
 *
 * @param {number} reputation
 * @returns {string}
 */
export function getReputationClass(reputation = 0) {
  if (reputation >= REPUTATION_BOUNDS.TRUSTED_MIN) return 'trusted';
  if (reputation >= REPUTATION_BOUNDS.FRIENDLY_MIN) return 'friendly';
  if (reputation >= REPUTATION_BOUNDS.WARM_MIN) return 'warm';
  if (reputation >= REPUTATION_BOUNDS.NEUTRAL_MIN) return 'neutral';
  if (reputation >= REPUTATION_BOUNDS.COLD_MIN) return 'cold';
  return 'hostile';
}
