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
 *   signed change; days and debt are positive when they grow, and cargo is a
 *   percentage of the hold, not units
 * @property {string|null} outcomeKey - Result scene, or null for the
 *   encounter's own portrait
 */

/**
 * What OutcomePanel shows for an encounter manager's outcome.
 *
 * @param {RawOutcome} rawOutcome
 * @param {string} encounterType
 * @param {string} choice
 * @param {{creditsPaid?: number, resourcesTaken?: import('@game/state/game-state').AppliedOutcome['resourcesTaken'], fineAddedToDebt?: number, failedJobs?: import('@game/state/game-state').FailedJob[], cargoUnitsLost?: number, karmaApplied?: number, factionRepApplied?: Record<string, number>, threatLevel?: import('@game/state/game-state').ThreatTier}} [applied] -
 *   What applying the outcome actually did; without it (a preview), costs and
 *   rewards count in full. creditsPaid and resourcesTaken fall short of the
 *   cost when the player had less; fineAddedToDebt is the part of a fine that
 *   went onto the debt; failedJobs lost their cargo or passenger; cargoUnitsLost is 0 when
 *   the hold had nothing to lose, so no cargo line shows; karmaApplied and
 *   factionRepApplied fall short of the rewards at a standing's bound, and
 *   include what a kidnapping cost.
 *   threatLevel is the crew's tier before an escalation, so the outcome
 *   repeats the cost the counter-proposal's Failure line promised.
 * @returns {DisplayOutcome}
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

  const costs = rawOutcome.costs || {};
  const taken = resourcesTaken ?? costs;
  if (taken.hull) resourceChanges.hull = -taken.hull;
  if (taken.engine) resourceChanges.engine = -taken.engine;
  if (taken.fuel) resourceChanges.fuel = -taken.fuel;
  if (taken.lifeSupport) resourceChanges.lifeSupport = -taken.lifeSupport;
  if (costs.days) resourceChanges.days = costs.days;

  if (cargoUnitsLost !== 0) {
    if (costs.cargoLoss === true) {
      resourceChanges.cargo =
        -FAILURE_CONFIG.DAMAGE_AMOUNTS.TOTAL_CARGO_LOSS_PERCENT;
    } else if (costs.cargoPercent) {
      resourceChanges.cargo = -costs.cargoPercent;
    }
  }

  const paid = creditsPaid ?? (costs.credits ?? 0) - fineAddedToDebt;
  if (paid > 0) {
    resourceChanges.credits = -paid;
  }
  if (fineAddedToDebt > 0) {
    resourceChanges.debt = fineAddedToDebt;
  }

  const rewards = rawOutcome.rewards || {};
  if (rewards.credits) {
    resourceChanges.credits = (resourceChanges.credits || 0) + rewards.credits;
  }

  /** @type {DisplayOutcome['karmaChanges']} */
  const karmaChanges = [];
  const karma = karmaApplied ?? rewards.karma;
  if (karma) {
    karmaChanges.push({ amount: karma });
  }

  /** @type {DisplayOutcome['reputationChanges']} */
  const reputationChanges = [];
  Object.entries(factionRepApplied ?? rewards.factionRep ?? {}).forEach(
    ([faction, amount]) => {
      if (amount) {
        reputationChanges.push({ faction, amount });
      }
    }
  );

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
    const { factionRep, cole, kidnapped } = job;
    const params = { job: formatFailedJob(job, factionRep, cole) };
    additionalEffects.push(
      kidnapped
        ? t('app.encounterOutcome.jobKidnapped', params)
        : t('app.encounterOutcome.jobFailed', params)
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

// The pirate buttons resolve as other choices (see DangerManager)
/** @type {Record<string, string>} */
const PIRATE_CHOICE_ALIASES = { flee: 'evasive', surrender: 'accept_demand' };

/** @type {Record<string, string>} */
const DISTRESS_KEYS = {
  respond: 'distress_rescued',
  ignore: 'distress_ignored',
  loot: 'distress_looted',
};

/**
 * The result scene for an outcome, or null for the encounter's own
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
