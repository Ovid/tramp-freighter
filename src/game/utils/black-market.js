/**
 * @fileoverview What outlaw fences pay for goods, and what dealing with them
 * costs in Authority standing.
 */

import { FACTION_CONFIG } from '@game/constants/danger.js';
import { BLACK_MARKET_CONFIG } from '@game/constants/economy.js';

/**
 * The price multiplier a fence pays, or null when outlaws don't know the
 * player well enough to deal at all.
 *
 * @param {number} outlawRep - Outlaw faction standing, -100 to 100
 * @returns {number|null}
 */
export function fenceMultiplier(outlawRep) {
  if (outlawRep <= 0) return null;
  const { FENCE_MIN_MULTIPLIER: min, FENCE_MAX_MULTIPLIER: max } =
    BLACK_MARKET_CONFIG;
  return min + (outlawRep / FACTION_CONFIG.MAX) * (max - min);
}

/**
 * Authority standing lost for fencing `units`, rounded up so even one unit
 * is noticed.
 *
 * @param {number} units - Units fenced, a positive whole number
 * @returns {number}
 */
export function fenceAuthorityCost(units) {
  return Math.ceil(units / BLACK_MARKET_CONFIG.FENCE_UNITS_PER_AUTHORITY_POINT);
}
