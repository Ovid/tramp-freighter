import { ECONOMY_CONFIG, MISSION_CONFIG } from '@game/constants.js';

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
 * The fee for abandoning a job, from its listed pay.
 *
 * @param {number} pay - The job's `rewards.credits`
 * @returns {number}
 */
export const calculateAbandonFee = (pay) =>
  ceilCredits(pay * MISSION_CONFIG.ABANDON_FEE_RATE);
