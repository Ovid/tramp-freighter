/**
 * @fileoverview Labels, colours, and previews of standing that several
 * encounter panels share.
 */

import { PIRATE_CREDIT_DEMAND_CONFIG } from '@game/constants/danger.js';
import { REPUTATION_BOUNDS, REPUTATION_TIERS } from '@game/constants/npcs.js';
import { formatFailedJob } from '@game/mission-text.js';
import { tierName } from '@game/utils/npc-text.js';
import { failureFactionChanges, standingChange } from '@game/utils/standing.js';
import { formatCredits } from '@game/utils/string-utils.js';
import { keyOf, t } from '@i18n/index.js';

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
 * The jobs a choice would fail, each with the faction reputation its failure
 * penalty would actually cost, worked out job after job from the standings
 * now as failing them does, and for one of Cole's favors what failing it
 * costs with him.
 *
 * @param {readonly import('@game/state/game-state').Mission[]} jobs
 * @param {Record<string, number>|undefined} factions - Faction standings now
 * @param {(mandatory: boolean) => import('@game/state/game-state').ColeFavorFailureCost} previewColeFavorFailure
 * @returns {string[]}
 */
export function failedJobsPreview(jobs, factions, previewColeFavorFailure) {
  const changes = failureFactionChanges(jobs, factions);
  return jobs.map((job, i) =>
    formatFailedJob(
      job,
      changes[i] ?? {},
      job.source === 'cole'
        ? previewColeFavorFailure(Boolean(job.mandatory))
        : undefined
    )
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

const TIERS_HIGH_TO_LOW = Object.values(REPUTATION_TIERS).sort(
  (a, b) => b.min - a.min
);

/**
 * Get reputation tier label for a faction reputation value. Outlaws and
 * civilians use the NPC tier names; the authorities have their own.
 *
 * @param {number} reputation - Reputation value
 * @param {'outlaw'|'authority'} factionType - Faction type determines label set
 * @returns {string} Tier label
 */
export function getReputationTier(reputation = 0, factionType = 'outlaw') {
  const tier =
    TIERS_HIGH_TO_LOW.find(({ min }) => reputation >= min) ??
    REPUTATION_TIERS.hostile;
  return factionType === 'authority'
    ? t(keyOf('danger.text.tier.authority', tier.id))
    : tierName(tier);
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
      return 'var(--color-success)'; // Green - easy encounter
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

/**
 * The range a pirate credit demand is drawn from, as the panels show it.
 *
 * @returns {string}
 */
export function creditDemandRangeText() {
  return `${formatCredits(PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND)}-${formatCredits(PIRATE_CREDIT_DEMAND_CONFIG.MAX_CREDIT_DEMAND)}`;
}
