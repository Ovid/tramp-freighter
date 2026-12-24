/**
 * @fileoverview The formulas for distance, fuel, and travel time, before a
 * ship's condition and upgrades change them.
 */

import { FUEL_PRICING_CONFIG } from '@game/constants/economy.js';
import { NAVIGATION_CONFIG } from '@game/constants/navigation.js';

/**
 * Straight-line distance from Sol, which is the map's origin, in light-years.
 *
 * @param {{x: number, y: number, z: number}} system - Star map coordinates
 * @returns {number}
 */
export function calculateDistanceFromSol(system) {
  return calculateDistanceBetween(system, { x: 0, y: 0, z: 0 });
}

/**
 * Straight-line distance between two star systems, in light-years.
 *
 * @param {{x: number, y: number, z: number}} a - Star map coordinates
 * @param {{x: number, y: number, z: number}} b - Star map coordinates
 * @returns {number}
 */
export function calculateDistanceBetween(a, b) {
  return (
    Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) * NAVIGATION_CONFIG.LY_PER_UNIT
  );
}

/**
 * Station fuel price per unit of fuel: core systems are cheapest, and
 * fuel gets dearer the further a system is from Sol. A system missing from
 * `starData` gets the inner-system price.
 *
 * @param {number} systemId
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @returns {number}
 */
export function getFuelPricePerUnit(systemId, starData) {
  if (FUEL_PRICING_CONFIG.CORE_SYSTEMS.IDS.includes(systemId)) {
    return FUEL_PRICING_CONFIG.CORE_SYSTEMS.PRICE_PER_UNIT;
  }

  const system = starData.find((s) => s.id === systemId);
  if (!system) {
    return FUEL_PRICING_CONFIG.INNER_SYSTEMS.PRICE_PER_UNIT;
  }

  const distanceFromSol = calculateDistanceFromSol(system);

  if (distanceFromSol < FUEL_PRICING_CONFIG.INNER_SYSTEMS.DISTANCE_THRESHOLD) {
    return FUEL_PRICING_CONFIG.INNER_SYSTEMS.PRICE_PER_UNIT;
  }

  if (
    distanceFromSol < FUEL_PRICING_CONFIG.MID_RANGE_SYSTEMS.DISTANCE_THRESHOLD
  ) {
    return FUEL_PRICING_CONFIG.MID_RANGE_SYSTEMS.PRICE_PER_UNIT;
  }

  return FUEL_PRICING_CONFIG.OUTER_SYSTEMS.PRICE_PER_UNIT;
}

/**
 * Units of fuel for a jump of `distanceLY` light-years, before engine wear,
 * quirks, and upgrades.
 *
 * @param {number} distanceLY
 * @returns {number}
 */
export function calculateBaseFuelCost(distanceLY) {
  return (
    NAVIGATION_CONFIG.WORMHOLE_FUEL_BASE_COST +
    distanceLY * NAVIGATION_CONFIG.WORMHOLE_FUEL_DISTANCE_MULTIPLIER
  );
}

/**
 * Whole days a jump of `distanceLY` light-years takes, at least MIN_JUMP_DAYS.
 *
 * @param {number} distanceLY
 * @returns {number}
 */
export function calculateBaseJumpTime(distanceLY) {
  return Math.max(
    NAVIGATION_CONFIG.MIN_JUMP_DAYS,
    Math.ceil(distanceLY * NAVIGATION_CONFIG.DAYS_PER_LY)
  );
}
