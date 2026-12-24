/**
 * @fileoverview Modifiers to a player's chances that several kinds of
 * encounter share.
 */

import { COMBAT_CONFIG, KARMA_CONFIG } from '@game/constants/danger.js';

/**
 * The change karma makes to a success rate, to be added to it.
 *
 * @param {number} karma
 * @returns {number}
 */
export function calculateKarmaModifier(karma) {
  return karma * KARMA_CONFIG.SUCCESS_RATE_SCALE;
}

/**
 * The change a worn engine makes to the chance of outrunning pirates or
 * customs; 0 when the engine is sound.
 *
 * @param {number} engine - Engine condition, 0 to 100
 * @returns {number}
 */
export function enginePenalty(engine) {
  return engine < COMBAT_CONFIG.ENGINE_PENALTY_THRESHOLD
    ? COMBAT_CONFIG.ENGINE_PENALTY_VALUE
    : 0;
}
