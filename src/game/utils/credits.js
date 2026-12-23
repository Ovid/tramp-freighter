/**
 * @fileoverview Credit arithmetic: rounding, the fee for abandoning a job, and
 * the part of a cost the player can't pay.
 */

import { ECONOMY_CONFIG } from '@game/constants/economy.js';
import { MISSION_CONFIG } from '@game/constants/missions.js';

// Float products like 25 × 1.3199999999999998 land a hair off a whole number,
// and floor or ceil then moves them a full credit the wrong way
/** @param {number} amount */
const snapToWhole = (amount) => {
  const whole = Math.round(amount);
  return Math.abs(amount - whole) < ECONOMY_CONFIG.CREDIT_ROUNDING_EPSILON
    ? whole
    : amount;
};

/**
 * Credits rounded down, for what the player is paid.
 *
 * @param {number} amount
 * @returns {number}
 */
export const floorCredits = (amount) => Math.floor(snapToWhole(amount));

/**
 * Credits rounded up, for what the player is charged.
 *
 * @param {number} amount
 * @returns {number}
 */
export const ceilCredits = (amount) => Math.ceil(snapToWhole(amount));

/**
 * The fee for abandoning a job: a share of its listed pay, but never more
 * than the player holds. The rest is waived, like every non-fine cost
 * (OutcomeManager), so walking out never adds to debt.
 *
 * @param {number} pay - The job's `rewards.credits`
 * @param {number} credits - What the player holds now
 * @returns {number}
 */
export const calculateAbandonFee = (pay, credits) =>
  Math.min(ceilCredits(pay * MISSION_CONFIG.ABANDON_FEE_RATE), credits);

/**
 * The part of a credit cost the player can't cover. A cost takes what the
 * player has; the outcome puts a fine's unpaid rest onto the debt.
 *
 * @param {number} cost - Credits the cost asks for
 * @param {number} credits - Credits the player has
 * @returns {number}
 */
export function unpaidCredits(cost, credits) {
  return Math.max(0, cost - credits);
}
