/**
 * @fileoverview Limits what an outcome takes to what the player has, and says
 * whether what is left of the ship's condition loses the ship.
 */

import { REPAIR_CONFIG } from '@game/constants/ship.js';

/** @typedef {'fuel' | 'hull' | 'engine' | 'lifeSupport' | 'credits'} TakenResource */

/** @type {readonly TakenResource[]} */
const TAKEN_RESOURCES = Object.freeze([
  'fuel',
  'hull',
  'engine',
  'lifeSupport',
  'credits',
]);

/**
 * What `costs` take from a ship and purse holding `have`: each cost, or all
 * there is when there is less. Applying an outcome and previewing one both
 * go through here, so the player is shown what is taken.
 *
 * @param {Partial<Record<TakenResource, number>>} costs
 * @param {Record<TakenResource, number>} have
 * @returns {Record<TakenResource, number>} 0 for a resource `costs` doesn't
 *   name
 */
export function takenCosts(costs, have) {
  /** @type {Record<TakenResource, number>} */
  const taken = { fuel: 0, hull: 0, engine: 0, lifeSupport: 0, credits: 0 };
  for (const key of TAKEN_RESOURCES) {
    taken[key] = Math.min(costs[key] ?? 0, have[key]);
  }
  return taken;
}

/**
 * The system that loses the ship: the first that the player is shown at 0%.
 *
 * @param {import('@game/state/game-state').ShipCondition} condition
 * @returns {import('@game/state/game-state').ShipSystem | null}
 */
export function firstFailedSystem(condition) {
  return (
    REPAIR_CONFIG.SYSTEMS.find((id) => Math.round(condition[id]) <= 0) ?? null
  );
}
