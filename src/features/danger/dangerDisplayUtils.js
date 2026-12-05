import {
  KARMA_CONFIG,
  REPUTATION_BOUNDS,
  THREAT_ESCALATION_DEFAULT,
  THREAT_STRENGTH,
} from '@game/constants';
import { escalateEncounter, standingChange } from '@game/utils/danger-utils.js';
import { capitalizeFirst, toPercent } from '@game/utils/string-utils.js';

/** @type {Record<string, number>} */
const STRENGTH = THREAT_STRENGTH;

/**
 * What a failed counter-proposal costs, worked out from the tier the crew
 * escalates to. A Dangerous crew can't escalate, so failing there costs no
 * odds and the line says so.
 *
 * @param {string} [threatLevel]
 * @returns {string} The text after "Failure:"
 */
export function counterProposalFailureText(threatLevel) {
  const current = threatLevel || THREAT_ESCALATION_DEFAULT;
  const next = escalateEncounter({ threatLevel: current }).threatLevel;
  const cost = STRENGTH[next] - STRENGTH[current];
  if (cost <= 0) return 'combat, no change in odds';
  return `crew escalates to ${capitalizeFirst(next)} (−${toPercent(cost)}% combat odds)`;
}

/**
 * Signed text for the change `amount` would make to a standing now at
 * `current`: "+2", "-10", or "0" when it is already at that bound.
 *
 * @param {number} current - Karma or a faction's reputation now
 * @param {number} amount - The change the choice asks for
 * @param {{MIN: number, MAX: number}} bounds - KARMA_CONFIG or FACTION_CONFIG
 * @returns {string}
 */
export function previewStandingChange(current, amount, bounds) {
  return formatStandingChange(standingChange(current, amount, bounds));
}

/**
 * @param {number} change - A standing change already worked out
 * @returns {string} "+2", "-10" or "0"
 */
export function formatStandingChange(change) {
  return change > 0 ? `+${change}` : `${change}`;
}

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

/**
 * Get color for threat level display based on pirate encounter strength.
 * Colors follow the game's danger hierarchy to provide immediate visual feedback.
 *
 * @param {string} threatLevel - The threat level (weak, moderate, strong, dangerous)
 * @returns {string} CSS color value for the threat level
 */
export function getThreatLevelColor(threatLevel) {
  switch (threatLevel) {
    case 'weak':
      return '#00ff88'; // Green - easy encounter
    case 'moderate':
      return '#ffaa00'; // Orange - standard threat
    case 'strong':
      return '#ff6b6b'; // Red - serious danger
    case 'dangerous':
      return '#ff0000'; // Bright red - extreme threat
    default:
      return '#ffffff'; // White - unknown threat
  }
}
