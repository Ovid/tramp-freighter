/** @fileoverview Navigation rules: jump fuel and time costs. */

/**
 * Navigation Configuration
 *
 * Configuration for navigation calculations including coordinate scaling
 * and fuel capacity validation.
 */
export const NAVIGATION_CONFIG = {
  // Coordinate scale factor for converting map units to light-years
  // The starmap coordinates are stored in arbitrary map units.
  // The catalog includes stars out to 20 light-years from Sol.
  // The farthest star (Wolf 1481) has a radius of ~279.319 map units.
  // Therefore: 1 map unit ≈ 20 / 279.319 ≈ 0.0716027 light-years
  LY_PER_UNIT: 20 / 279.3190870671033,

  // Jump time formula: max(MIN_JUMP_DAYS, ceil(distanceLY * DAYS_PER_LY))
  DAYS_PER_LY: 0.5,
  MIN_JUMP_DAYS: 1,

  // Wormhole fuel cost formula: BASE + (distance * DISTANCE_MULTIPLIER)
  WORMHOLE_FUEL_BASE_COST: 10,
  WORMHOLE_FUEL_DISTANCE_MULTIPLIER: 2,

  // A wormhole line turns yellow when the jump leaves this much fuel or less
  FUEL_WARNING_REMAINING: 20,
};
