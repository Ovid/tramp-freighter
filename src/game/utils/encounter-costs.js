/**
 * @fileoverview What an encounter's result charges, for the results a panel
 * previews. The resolver and the panel both read it here, so a preview names
 * every cost its result has. Fines are in inspection-rules.js, and what is
 * taken from a player who has less is taken-costs.js.
 */

import {
  COMBAT_CONFIG,
  DISTRESS_CONFIG,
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

/** Answering a distress call. */
export function respondCosts() {
  const { DAYS_COST, FUEL_COST, LIFE_SUPPORT_COST } = DISTRESS_CONFIG.RESPOND;
  return {
    days: DAYS_COST,
    fuel: FUEL_COST,
    lifeSupport: LIFE_SUPPORT_COST,
  };
}

export function hullBreachCosts() {
  return {
    hull: FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE,
    cargoLoss: true,
    survivable: /** @type {const} */ (true),
  };
}

export function lifeSupportEmergencyCosts() {
  return {
    lifeSupport: FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST,
    survivable: /** @type {const} */ (true),
  };
}

/** An emergency restart, whether or not it works. */
export function emergencyRestartCosts() {
  return {
    engine: FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST,
    survivable: /** @type {const} */ (true),
  };
}

/** Calling for help with a failed engine. */
export function callForHelpCosts() {
  const { CREDITS_COST, DAYS_DELAY } =
    FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP;
  return {
    credits: CREDITS_COST,
    days: DAYS_DELAY,
    survivable: /** @type {const} */ (true),
  };
}

/** A jury rig, whether or not it works. */
export function juryRigCosts() {
  return {
    engine: FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST,
    survivable: /** @type {const} */ (true),
  };
}
