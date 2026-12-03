import { FUEL_PRICING_CONFIG, NAVIGATION_CONFIG } from '@game/constants.js';

/**
 * Calculate distance from Sol to a star system
 * Uses the standard Euclidean distance formula with coordinate scaling
 *
 * Coordinates are stored in map units. Multiply by LY_PER_UNIT to get light-years.
 * This is a fundamental game mechanic used for fuel pricing, navigation, and future features.
 *
 * @param {{x: number, y: number, z: number}} system - Star map coordinates
 * @returns {number} Distance in light years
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
 * Station fuel price per percentage point: core systems are cheapest, and
 * fuel gets dearer the further a system is from Sol.
 *
 * @param {number} systemId
 * @param {import('@game/state/game-state').StarSystem[]} starData
 * @returns {number}
 */
export function getFuelPricePerPercent(systemId, starData) {
  if (FUEL_PRICING_CONFIG.CORE_SYSTEMS.IDS.includes(systemId)) {
    return FUEL_PRICING_CONFIG.CORE_SYSTEMS.PRICE_PER_PERCENT;
  }

  const system = starData.find((s) => s.id === systemId);
  if (!system) {
    return FUEL_PRICING_CONFIG.INNER_SYSTEMS.PRICE_PER_PERCENT;
  }

  const distanceFromSol = calculateDistanceFromSol(system);

  if (distanceFromSol < FUEL_PRICING_CONFIG.INNER_SYSTEMS.DISTANCE_THRESHOLD) {
    return FUEL_PRICING_CONFIG.INNER_SYSTEMS.PRICE_PER_PERCENT;
  }

  if (
    distanceFromSol < FUEL_PRICING_CONFIG.MID_RANGE_SYSTEMS.DISTANCE_THRESHOLD
  ) {
    return FUEL_PRICING_CONFIG.MID_RANGE_SYSTEMS.PRICE_PER_PERCENT;
  }

  return FUEL_PRICING_CONFIG.OUTER_SYSTEMS.PRICE_PER_PERCENT;
}

/**
 * Calculate base jump time from distance in light-years.
 * Single source of truth for the jump-time formula used by NavigationSystem,
 * wormhole-graph, and mission-generator.
 *
 * @param {number} distanceLY - Distance in light years
 * @returns {number} Jump time in days (integer, minimum 1)
 */
export function calculateBaseJumpTime(distanceLY) {
  return Math.max(
    NAVIGATION_CONFIG.MIN_JUMP_DAYS,
    Math.ceil(distanceLY * NAVIGATION_CONFIG.DAYS_PER_LY)
  );
}
