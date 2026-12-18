import { FACTION_CONFIG } from '@game/constants.js';

/**
 * How far a bounded standing (karma or a faction's reputation) actually moves
 * when `amount` is applied, since it stops at its bounds.
 *
 * @param {number} current - Standing now
 * @param {number} amount - Requested change
 * @param {{MIN: number, MAX: number}} bounds - KARMA_CONFIG or FACTION_CONFIG
 * @returns {number}
 */
export function standingChange(current, amount, { MIN, MAX }) {
  return Math.max(MIN, Math.min(MAX, current + amount)) - current;
}

/**
 * Returns whether `faction` is one of FACTION_CONFIG.FACTIONS.
 *
 * @param {string} faction
 * @returns {faction is import('@game/state/game-state').Faction}
 */
export function isFaction(faction) {
  return FACTION_CONFIG.FACTIONS.some((f) => f === faction);
}

/**
 * Throws if `faction` is not one of FACTION_CONFIG.FACTIONS.
 *
 * @param {string} faction
 * @returns {asserts faction is import('@game/state/game-state').Faction}
 */
export function assertFaction(faction) {
  if (!isFaction(faction)) {
    throw new Error(
      `Invalid faction: ${faction}. Valid factions: ${FACTION_CONFIG.FACTIONS.join(', ')}`
    );
  }
}
