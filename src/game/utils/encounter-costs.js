/**
 * @fileoverview What an encounter's result charges, for the results a panel
 * previews. The resolver and the panel both read it here, so a preview names
 * every cost its result has. Fines are in inspection-rules.js, and what is
 * taken from a player who has less is taken-costs.js.
 */

import {
  COMBAT_CONFIG,
  FAILURE_CONFIG,
  INSPECTION_CONFIG,
} from '@game/constants/danger.js';

/** Outrunning pirates. */
export function evasiveEscapeCosts() {
  const { SUCCESS_FUEL_COST, SUCCESS_ENGINE_COST } = COMBAT_CONFIG.EVASIVE;
  return { fuel: SUCCESS_FUEL_COST, engine: SUCCESS_ENGINE_COST };
}

/**
 * Losing a fight, when the pirates board and empty the hold.
 *
 * @param {number} hull - The damage after ship effects
 */
export function boardedCosts(hull) {
  return {
    hull,
    credits: COMBAT_CONFIG.RETURN_FIRE.FAILURE_CREDITS_LOSS,
    cargoLoss: true,
  };
}

/** Running from customs, whether or not the ship gets away. */
export function customsBurnCosts() {
  const { FUEL_COST, HULL_COST } = INSPECTION_CONFIG.FLEE;
  return { fuel: FUEL_COST, hull: HULL_COST };
}

export function hullBreachCosts() {
  return { hull: FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE, cargoLoss: true };
}

/** An emergency restart, whether or not it works. */
export function emergencyRestartCosts() {
  return {
    engine: FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST,
  };
}

/** A jury rig, whether or not it works. */
export function juryRigCosts() {
  return { engine: FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST };
}
