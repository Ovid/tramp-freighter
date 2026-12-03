import { BLACK_MARKET_CONFIG, FACTION_CONFIG } from '@game/constants.js';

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
