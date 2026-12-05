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
 * @param {number} pricePerUnit - Fuel price per unit of fuel
 * @returns {number} Maximum affordable units of fuel
 */
export function calculateMaxAffordable(credits, pricePerUnit) {
  if (pricePerUnit <= 0) {
    return 0;
  }
  return Math.floor(credits / pricePerUnit);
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
 * @param {number} currentFuel - Current fuel in units
 * @param {number} credits - Player's current credits
 * @param {number} pricePerUnit - Fuel price per unit of fuel
 * @param {number} maxFuel - The ship's fuel capacity, from the game
 * @returns {number} Maximum units of fuel to add
 */
export function calculateMaxRefuel(
  currentFuel,
  credits,
  pricePerUnit,
  maxFuel
) {
  const maxAffordable = calculateMaxAffordable(credits, pricePerUnit);
  const maxCapacity = calculateMaxCapacity(currentFuel, maxFuel);
  return Math.max(0, Math.min(maxAffordable, maxCapacity));
}
