import { FAILURE_CONFIG } from '@game/constants.js';

/**
 * Transform a raw DangerManager outcome into the shape OutcomePanel expects.
 *
 * DangerManager returns: { success, costs, rewards, description }
 * OutcomePanel expects: { success, encounterType, choiceMade, explanation,
 *   modifiers, consequences, karmaChanges, reputationChanges, resourceChanges,
 *   outcomeKey }
 *
 * @param {Object} rawOutcome - Raw outcome from DangerManager resolution
 * @param {string} encounterType - Encounter type (pirate, inspection, etc.)
 * @param {string} choice - Player's choice string
 * @param {Object} [applied] - What applying the outcome actually did
 * @param {number} [applied.creditsPaid] - Credits the cost actually took,
 *   which is less than the cost when the player couldn't cover it
 * @param {number} [applied.fineAddedToDebt] - Part of a fine the player
 *   couldn't pay, which went onto the debt
 * @param {string[]} [applied.failedJobs] - Jobs failed because their cargo
 *   was lost
 * @returns {Object} Transformed outcome for OutcomePanel
 */
export function transformOutcomeForDisplay(
  rawOutcome,
  encounterType,
  choice,
  { creditsPaid, fineAddedToDebt = 0, failedJobs = [] } = {}
) {
  const resourceChanges = {};

  // Convert costs to negative resource changes (days kept positive as a delay)
  const costs = rawOutcome.costs || {};
  if (costs.hull) resourceChanges.hull = -costs.hull;
  if (costs.engine) resourceChanges.engine = -costs.engine;
  if (costs.fuel) resourceChanges.fuel = -costs.fuel;
  if (costs.lifeSupport) resourceChanges.lifeSupport = -costs.lifeSupport;
  if (costs.days) resourceChanges.days = costs.days;

  // Cargo loss tracking
  if (costs.cargoLoss === true) {
    resourceChanges.cargo =
      -FAILURE_CONFIG.DAMAGE_AMOUNTS.TOTAL_CARGO_LOSS_PERCENT;
  } else if (costs.cargoPercent) {
    resourceChanges.cargo = -costs.cargoPercent;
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
  const karmaChanges = [];
  if (rewards.karma) {
    karmaChanges.push({ amount: rewards.karma, reason: encounterType });
  }

  // Extract faction reputation changes
  const reputationChanges = [];
  if (rewards.factionRep) {
    Object.entries(rewards.factionRep).forEach(([faction, amount]) => {
      reputationChanges.push({ faction, amount, reason: encounterType });
    });
  }

  // Build consequences with additional effects
  const consequences = {};
  const additionalEffects = [];

  if (rawOutcome.escalate) {
    additionalEffects.push(
      'Pirates become more aggressive (threat level increased)'
    );
  }

  if (costs.restrictedGoodsConfiscated) {
    additionalEffects.push('Restricted goods confiscated by customs');
  }

  if (costs.hiddenCargoConfiscated) {
    additionalEffects.push('Hidden cargo discovered and confiscated');
  }

  for (const title of failedJobs) {
    additionalEffects.push(`Job failed: ${title} (its cargo is gone)`);
  }

  if (additionalEffects.length > 0) {
    consequences.additionalEffects = additionalEffects;
  }

  return {
    success: rawOutcome.success,
    encounterType,
    choiceMade: choice,
    explanation: rawOutcome.description,
    modifiers: [],
    consequences,
    karmaChanges,
    reputationChanges,
    resourceChanges,
    outcomeKey: getOutcomeKey(rawOutcome, encounterType, choice),
  };
}

// The pirate buttons resolve as other choices (see GameCoordinator)
const PIRATE_CHOICE_ALIASES = { flee: 'evasive', surrender: 'accept_demand' };

const DISTRESS_KEYS = {
  respond: 'distress_rescued',
  ignore: 'distress_ignored',
  loot: 'distress_looted',
};

/**
 * Pick the result scene for an outcome, or null for the encounter's own
 * portrait. Reads costs because some results share choice and success.
 *
 * @param {{ success: boolean, costs?: Object }} rawOutcome
 * @param {string} encounterType
 * @param {string} choice
 * @returns {string|null}
 */
function getOutcomeKey({ success, costs = {} }, encounterType, choice) {
  if (encounterType === 'distress_call') return DISTRESS_KEYS[choice] ?? null;

  if (encounterType === 'inspection') {
    if (choice === 'flee') return 'inspection_flee';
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
