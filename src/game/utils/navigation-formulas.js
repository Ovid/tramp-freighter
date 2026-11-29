import { FUEL_PRICING_CONFIG, NAVIGATION_CONFIG } from '@game/constants.js';

/**
 * Calculate distance from Sol to a star system
 * Uses the standard Euclidean distance formula with coordinate scaling
 *
 * Coordinates are stored in map units. Multiply by LY_PER_UNIT to get light-years.
 * This is a fundamental game mechanic used for fuel pricing, navigation, and future features.
 *
 * @param {Object} system - Star system with x, y, z coordinates
 * @returns {number} Distance in light years
 */
export function calculateDistanceFromSol(system) {
  const r = Math.hypot(system.x, system.y, system.z);
  return r * NAVIGATION_CONFIG.LY_PER_UNIT;
}

/**
 * Station fuel price per percentage point: core systems are cheapest, and
 * fuel gets dearer the further a system is from Sol.
 *
 * @param {number} systemId
 * @param {Array} starData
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
