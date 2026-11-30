import { FAILURE_CONFIG } from '@game/constants.js';

/**
 * Transform a raw DangerManager outcome into the shape OutcomePanel expects.
 *
 * DangerManager returns: { success, costs, rewards, description }
 * OutcomePanel expects: { success, encounterType, choiceMade, explanation,
 *   modifiers, consequences, karmaChanges, reputationChanges, resourceChanges }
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
  };
}
