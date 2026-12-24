/**
 * @fileoverview Reshapes what an encounter manager returns into what
 * OutcomePanel draws.
 */

import {
  FAILURE_CONFIG,
  THREAT_ESCALATION_DEFAULT,
  THREAT_STRENGTH,
} from '@game/constants/danger.js';
import { formatFailedJob } from '@game/mission-text.js';
import { escalateEncounter } from '@game/utils/pirate-rules.js';
import { capitalizeFirst, toPercent } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';
import { translateKeyed } from '@i18n/keyed-text.js';

/**
 * What a failed counter-proposal costs, worked out from the tier the crew
 * escalates to. A Dangerous crew can't escalate, so failing there costs no
 * odds and the line says so.
 *
 * @param {import('@game/state/game-state').ThreatTier} [threatLevel]
 * @returns {string} The text after "Failure:"
 */
export function counterProposalFailureText(threatLevel) {
  const current = threatLevel || THREAT_ESCALATION_DEFAULT;
  const next = escalateEncounter({ threatLevel: current }).threatLevel;
  const cost = THREAT_STRENGTH[next] - THREAT_STRENGTH[current];
  if (cost <= 0) return t('app.encounterOutcome.noChangeInOdds');
  return t('app.encounterOutcome.crewEscalates', {
    tier: next,
    percent: toPercent(cost),
  });
}

/**
 * A resolver's result, once a refused choice has been filtered out
 * @typedef {import('@game/state/game-state').ResolvedOutcome} RawOutcome
 */
/**
 * What OutcomePanel shows
 * @typedef {object} DisplayOutcome
 * @property {boolean} success
 * @property {string} [badge] - Shown in place of Success or Failure
 * @property {string} encounterType
 * @property {string} choiceMade
 * @property {string} explanation
 * @property {{additionalEffects?: string[]}} consequences
 * @property {{amount: number}[]} karmaChanges
 * @property {{faction: string, amount: number}[]} reputationChanges
 * @property {Record<string, number>} resourceChanges - Resource name to
 *   signed change; days and debt are positive when they grow
 * @property {string|null} outcomeKey - Result scene, or null for the
 *   encounter's own portrait
 */

/**
 * Transform an encounter manager's outcome into the shape OutcomePanel expects.
 *
 * The manager returns: { success, costs, rewards, descriptionKey,
 *   descriptionParams }
 * OutcomePanel expects: { success, encounterType, choiceMade, explanation,
 *   consequences, karmaChanges, reputationChanges, resourceChanges,
 *   outcomeKey }
 *
 * @param {RawOutcome} rawOutcome - Raw outcome from the encounter's manager
 * @param {string} encounterType - Encounter type (pirate, inspection, etc.)
 * @param {string} choice - Player's choice string
 * @param {{creditsPaid?: number, resourcesTaken?: import('@game/state/game-state').AppliedOutcome['resourcesTaken'], fineAddedToDebt?: number, failedJobs?: import('@game/state/game-state').FailedJob[], cargoUnitsLost?: number, karmaApplied?: number, factionRepApplied?: Record<string, number>, threatLevel?: import('@game/state/game-state').ThreatTier}} [applied] -
 *   What applying the outcome actually did. creditsPaid is less than the
 *   cost when the player couldn't cover it, and resourcesTaken the fuel and
 *   condition taken, less than the cost when there was less; fineAddedToDebt is the part of a
 *   fine that went onto the debt; failedJobs lost their cargo;
 *   cargoUnitsLost is 0 when the hold had nothing to lose; karmaApplied
 *   and factionRepApplied fall short of the rewards at a standing's bound.
 *   threatLevel is the crew's tier before an escalation, so the outcome
 *   repeats the cost the counter-proposal's Failure line promised.
 * @returns {DisplayOutcome} Transformed outcome for OutcomePanel
 */
export function transformOutcomeForDisplay(
  rawOutcome,
  encounterType,
  choice,
  {
    creditsPaid,
    resourcesTaken,
    fineAddedToDebt = 0,
    failedJobs = [],
    cargoUnitsLost,
    karmaApplied,
    factionRepApplied,
    threatLevel,
  } = {}
) {
  /** @type {Record<string, number>} */
  const resourceChanges = {};

  // Convert costs to negative resource changes (days kept positive as a
  // delay). Without an applied result (the outcome was only previewed),
  // assume the full cost was taken.
  const costs = rawOutcome.costs || {};
  const taken = resourcesTaken ?? costs;
  if (taken.hull) resourceChanges.hull = -taken.hull;
  if (taken.engine) resourceChanges.engine = -taken.engine;
  if (taken.fuel) resourceChanges.fuel = -taken.fuel;
  if (taken.lifeSupport) resourceChanges.lifeSupport = -taken.lifeSupport;
  if (costs.days) resourceChanges.days = costs.days;

  // A hold with nothing to lose shows no cargo line
  if (cargoUnitsLost !== 0) {
    if (costs.cargoLoss === true) {
      resourceChanges.cargo =
        -FAILURE_CONFIG.DAMAGE_AMOUNTS.TOTAL_CARGO_LOSS_PERCENT;
    } else if (costs.cargoPercent) {
      resourceChanges.cargo = -costs.cargoPercent;
    }
  }

  // Credit costs (negative). Without an applied result (the outcome was
  // only previewed), assume the full cost was paid.
  const paid = creditsPaid ?? (costs.credits ?? 0) - fineAddedToDebt;
  if (paid > 0) {
    resourceChanges.credits = -paid;
  }
  if (fineAddedToDebt > 0) {
    resourceChanges.debt = fineAddedToDebt;
  }

  // Credit rewards (positive)
  const rewards = rawOutcome.rewards || {};
  if (rewards.credits) {
    resourceChanges.credits = (resourceChanges.credits || 0) + rewards.credits;
  }

  // Extract karma changes
  /** @type {DisplayOutcome['karmaChanges']} */
  const karmaChanges = [];
  // Without an applied result (the outcome was only previewed), assume the
  // full change was made
  const karma = karmaApplied ?? rewards.karma;
  if (karma) {
    karmaChanges.push({ amount: karma });
  }

  // Extract faction reputation changes
  /** @type {DisplayOutcome['reputationChanges']} */
  const reputationChanges = [];
  Object.entries(factionRepApplied ?? rewards.factionRep ?? {}).forEach(
    ([faction, amount]) => {
      if (amount) {
        reputationChanges.push({ faction, amount });
      }
    }
  );

  // Build consequences with additional effects
  /** @type {DisplayOutcome['consequences']} */
  const consequences = {};
  const additionalEffects = [];

  if (rawOutcome.escalate) {
    additionalEffects.push(
      capitalizeFirst(counterProposalFailureText(threatLevel))
    );
  }

  if (costs.restrictedGoodsConfiscated) {
    additionalEffects.push(t('app.encounterOutcome.restrictedConfiscated'));
  }

  if (costs.hiddenCargoConfiscated) {
    additionalEffects.push(t('app.encounterOutcome.hiddenConfiscated'));
  }

  for (const job of failedJobs) {
    const { factionRep, cole } = job;
    additionalEffects.push(
      t('app.encounterOutcome.jobFailed', {
        job: formatFailedJob(job, factionRep, cole),
      })
    );
  }

  if (additionalEffects.length > 0) {
    consequences.additionalEffects = additionalEffects;
  }

  return {
    success: rawOutcome.success,
    // Drawn from the keys, so text built in one language follows a switch
    badge: rawOutcome.badgeKey && t(rawOutcome.badgeKey),
    encounterType,
    choiceMade: choice,
    explanation: translateKeyed(
      rawOutcome.descriptionKey,
      rawOutcome.descriptionParams
    ),
    consequences,
    karmaChanges,
    reputationChanges,
    resourceChanges,
    outcomeKey: getOutcomeKey(rawOutcome, encounterType, choice),
  };
}

// The pirate buttons resolve as other choices (see GameCoordinator)
/** @type {Record<string, string>} */
const PIRATE_CHOICE_ALIASES = { flee: 'evasive', surrender: 'accept_demand' };

/** @type {Record<string, string>} */
const DISTRESS_KEYS = {
  respond: 'distress_rescued',
  ignore: 'distress_ignored',
  loot: 'distress_looted',
};

/**
 * Pick the result scene for an outcome, or null for the encounter's own
 * portrait. Reads costs because some results share choice and success.
 *
 * @param {RawOutcome} rawOutcome
 * @param {string} encounterType
 * @param {string} choice
 * @returns {string|null}
 */
function getOutcomeKey({ success, costs = {} }, encounterType, choice) {
  if (encounterType === 'distress_call') return DISTRESS_KEYS[choice] ?? null;

  if (encounterType === 'inspection') {
    if (choice === 'flee' && success) return 'inspection_flee';
    if (choice === 'bribe' && success) return 'inspection_bribe';
    return costs.isFine ? 'inspection_fined' : null;
  }

  if (encounterType !== 'pirate') return null;

  switch (PIRATE_CHOICE_ALIASES[choice] ?? choice) {
    case 'evasive':
      return success ? 'pirate_escaped' : 'pirate_hit';
    case 'return_fire':
      return success ? 'pirate_drove_off' : 'pirate_boarded';
    case 'dump_cargo':
      return 'pirate_dump_cargo';
    case 'distress_call':
      return success ? 'pirate_patrol' : 'pirate_hit';
    case 'accept_demand':
      if (success) return 'pirate_tribute';
      return costs.kidnappedPassengerId
        ? 'pirate_passenger_taken'
        : 'pirate_hit';
    case 'counter_proposal':
      return success ? 'pirate_tribute' : null;
    default:
      return null;
  }
}
