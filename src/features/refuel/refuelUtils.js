/**
 * Refuel utility functions - Pure functions for refuel calculations and validation
 *
 * These functions are extracted from the RefuelPanel component to separate
 * business logic from UI concerns, making them easier to test and reuse.
 *
 * React Migration Spec - Requirements 15.2, 15.5
 */

/**
 * Calculate the maximum amount that can be refueled based on credits
 *
 * @param {number} credits - Player's current credits
 * @param {number} pricePerPercent - Fuel price per percentage point
 * @returns {number} Maximum affordable amount (percentage points)
 */
export function calculateMaxAffordable(credits, pricePerPercent) {
  if (pricePerPercent <= 0) {
    return 0;
  }
  return Math.floor(credits / pricePerPercent);
}

/**
 * Returns the whole units of fuel that fit in the tank.
 *
 * Rounds down, so the amount never exceeds what the refuel validator, which
 * checks capacity exactly, accepts.
 *
 * @param {number} currentFuel - Current fuel in units
 * @param {number} maxFuel - The ship's fuel capacity, from the game
 * @returns {number}
 */
export function calculateMaxCapacity(currentFuel, maxFuel) {
  return Math.floor(maxFuel - currentFuel);
}

/**
 * Calculate the maximum amount that can be refueled (considering both credits and capacity)
 *
 * @param {number} currentFuel - Current fuel percentage
 * @param {number} credits - Player's current credits
 * @param {number} pricePerPercent - Fuel price per percentage point
 * @param {number} maxFuel - The ship's fuel capacity, from the game
 * @returns {number} Maximum refuel amount (percentage points)
 */
export function calculateMaxRefuel(
  currentFuel,
  credits,
  pricePerPercent,
  maxFuel
) {
  const maxAffordable = calculateMaxAffordable(credits, pricePerPercent);
  const maxCapacity = calculateMaxCapacity(currentFuel, maxFuel);
  return Math.max(0, Math.min(maxAffordable, maxCapacity));
}
