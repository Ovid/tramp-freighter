/** @fileoverview Navigation rules: jump fuel and time costs. */

export const NAVIGATION_CONFIG = {
  // Star coordinates are in arbitrary map units. The catalog reaches 20 light
  // years from Sol, so its farthest star, Wolf 1481, sets the scale.
  LY_PER_UNIT: 20 / 279.3190870671033,

  // Jump days, before engine wear = max(MIN_JUMP_DAYS, ceil(distanceLY * DAYS_PER_LY))
  DAYS_PER_LY: 0.5,
  MIN_JUMP_DAYS: 1,

  // Fuel, before engine wear, quirks, and upgrades = base cost + distance in
  // light years * multiplier
  WORMHOLE_FUEL_BASE_COST: 10,
  WORMHOLE_FUEL_DISTANCE_MULTIPLIER: 2,

  // A wormhole line turns yellow when the jump leaves this much fuel or less
  FUEL_WARNING_REMAINING: 20,
};
