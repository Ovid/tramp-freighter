/**
 * @fileoverview Limits what an outcome takes to what the player has, and says
 * whether what is left of the ship's condition is critical or loses the ship.
 */

import { REPAIR_CONFIG, SHIP_CONFIG } from '@game/constants/ship.js';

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
 * @param {string} key
 * @returns {key is import('@game/state/game-state').ShipSystem}
 */
const isSystem = (key) =>
  REPAIR_CONFIG.SYSTEMS.some((system) => system === key);

/**
 * What `costs` take from a ship and purse holding `have`: each cost, or all
 * there is when there is less. Applying an outcome and previewing one both
 * go through here, so the player is shown what is taken. Survivable damage
 * leaves a system at 1%, or as it was if it is already below that.
 *
 * @param {Partial<Record<TakenResource, number>> & {survivable?: true}} costs
 * @param {Record<TakenResource, number>} have
 * @returns {Record<TakenResource, number>} 0 for a resource `costs` doesn't
 *   name
 */
export function takenCosts(costs, have) {
  /** @type {Record<TakenResource, number>} */
  const taken = { fuel: 0, hull: 0, engine: 0, lifeSupport: 0, credits: 0 };
  for (const key of TAKEN_RESOURCES) {
    const kept =
      costs.survivable && isSystem(key) ? SHIP_CONFIG.SURVIVED_CONDITION : 0;
    taken[key] = Math.min(costs[key] ?? 0, Math.max(0, have[key] - kept));
  }
  return taken;
}

/**
 * Whether a system is critical. It judges the whole percentage the player sees,
 * so a system shown at 20% is critical to every rule and screen.
 *
 * @param {number} condition - Percent, possibly fractional
 * @returns {boolean}
 */
export function isCritical(condition) {
  return Math.round(condition) <= REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD;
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

/**
 * The system `costs` would destroy, losing the ship. One that had already
 * failed and that `costs` doesn't damage doesn't count.
 *
 * @param {Partial<import('@game/state/game-state').ShipCondition> & {survivable?: true}} costs
 * @param {import('@game/state/game-state').ShipCondition} have
 * @returns {import('@game/state/game-state').ShipSystem | null}
 */
export function systemLostTo(costs, have) {
  if (costs.survivable) return null;
  return (
    REPAIR_CONFIG.SYSTEMS.find((id) => {
      const damage = costs[id] ?? 0;
      return damage > 0 && Math.round(have[id] - damage) <= 0;
    }) ?? null
  );
}
