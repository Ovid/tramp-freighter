/**
 * @fileoverview Labels, colours, and previews of standing that several
 * encounter panels share.
 */

import { PIRATE_CREDIT_DEMAND_CONFIG } from '@game/constants/danger.js';
import { REPUTATION_BOUNDS, REPUTATION_TIERS } from '@game/constants/npcs.js';
import { formatFailedJob } from '@game/mission-text.js';
import { tierName } from '@game/utils/npc-text.js';
import { failureFactionChanges, standingChange } from '@game/utils/standing.js';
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
 * One line per job a choice would fail, with the faction reputation its
 * failure would actually cost, and for one of Cole's favors the cost with him.
 * The order of `jobs` matters: see failureFactionChanges.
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
 * @returns {string} "+2", "-10", or "0"
 */
export function formatStandingChange(change) {
  return change > 0 ? `+${change}` : `${change}`;
}

/**
 * The CSS class a karma value is shown in.
 *
 * @param {number} karma
 * @returns {string}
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
 * The tier name shown for a faction reputation. Outlaws and civilians use the
 * NPC tier names; the authorities have their own.
 *
 * @param {number} reputation
 * @param {'outlaw'|'authority'} factionType
 * @returns {string}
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
 * The CSS class a faction reputation is shown in. The panels' stylesheets
 * have no .family rule, so that tier shows in the trusted colour.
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
 * The CSS colour a pirate threat level is shown in.
 *
 * @param {string} threatLevel
 * @returns {string}
 */
export function getThreatLevelColor(threatLevel) {
  switch (threatLevel) {
    case 'weak':
      return 'var(--color-success)';
    case 'moderate':
      return 'var(--color-warning)';
    case 'strong':
      return 'var(--color-danger)';
    case 'dangerous':
      return 'var(--color-critical)';
    default:
      return 'var(--color-white)';
  }
}

/**
 * The range a pirate credit demand is drawn from, as the panels show it.
 *
 * @returns {string}
 */
export function creditDemandRangeText() {
  return t('common.creditRange', {
    min: PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND,
    max: PIRATE_CREDIT_DEMAND_CONFIG.MAX_CREDIT_DEMAND,
  });
}
