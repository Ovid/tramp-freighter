import { FACTION_CONFIG, REPUTATION_BOUNDS } from '@game/constants';
import { standingChange } from '@game/utils/danger-utils.js';
import { formatFailedJob } from '@game/utils/string-utils.js';

import { KARMA_DISPLAY_THRESHOLDS } from '@components/ui-config.js';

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
 * A job a choice would fail, with the faction reputation its failure
 * penalty would actually cost from the standings now, and for one of Cole's
 * favors what failing it costs with him.
 *
 * @param {import('@game/state/game-state').Mission} job
 * @param {Record<string, number>|undefined} factions - Faction standings now
 * @param {(mandatory: boolean) => import('@game/state/game-state').ColeFavorFailureCost} previewColeFavorFailure
 * @returns {string}
 */
export function failedJobPreview(job, factions, previewColeFavorFailure) {
  /** @type {Record<string, number>} */
  const changes = {};
  for (const [faction, amount] of Object.entries(
    job.penalties?.failure?.faction ?? {}
  )) {
    changes[faction] = standingChange(
      factions?.[faction] ?? 0,
      amount,
      FACTION_CONFIG
    );
  }
  return formatFailedJob(
    job.title,
    changes,
    job.source === 'cole'
      ? previewColeFavorFailure(Boolean(job.mandatory))
      : undefined
  );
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
  if (karma >= KARMA_DISPLAY_THRESHOLDS.SAINT) return 'very-good';
  if (karma >= KARMA_DISPLAY_THRESHOLDS.GOOD) return 'good';
  if (karma >= KARMA_DISPLAY_THRESHOLDS.BAD) return 'neutral';
  if (karma >= KARMA_DISPLAY_THRESHOLDS.VILLAIN) return 'bad';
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
