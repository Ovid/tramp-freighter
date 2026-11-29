/**
 * Refuel utility functions - Pure functions for refuel calculations and validation
 *
 * These functions are extracted from the RefuelPanel component to separate
 * business logic from UI concerns, making them easier to test and reuse.
 *
 * React Migration Spec - Requirements 15.2, 15.5
 */

/**
 * Calculate the total cost of refueling
 *
 * @param {number} amount - Amount to refuel (percentage points)
 * @param {number} pricePerPercent - Fuel price per percentage point
 * @returns {number} Total cost in credits
 */
export function calculateRefuelCost(amount, pricePerPercent) {
  return amount * pricePerPercent;
}

/**
 * Calculate the discounted total cost of refueling
 *
 * @param {number} amount - Amount to refuel (percentage points)
 * @param {number} pricePerPercent - Fuel price per percentage point
 * @param {number} discountPercentage - Discount as decimal (e.g., 0.15 for 15%)
 * @returns {number} Discounted total cost in credits
 */
export function calculateDiscountedRefuelCost(
  amount,
  pricePerPercent,
  discountPercentage
) {
  const baseCost = calculateRefuelCost(amount, pricePerPercent);
  return Math.ceil(baseCost * (1 - discountPercentage));
}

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
 * Calculate the maximum amount that can be refueled based on capacity
 *
 * Uses Math.ceil to round up fractional remaining capacity, allowing players
 * to fill the tank exactly even when current fuel has fractional values.
 * The validation epsilon in GameCoordinator handles the slight overage.
 *
 * @param {number} currentFuel - Current fuel percentage
 * @param {number} maxFuel - The ship's fuel capacity, from the game
 * @returns {number} Maximum capacity amount (percentage points)
 */
export function calculateMaxCapacity(currentFuel, maxFuel) {
  return Math.ceil(maxFuel - currentFuel);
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
