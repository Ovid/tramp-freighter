/**
 * @fileoverview How much fuel a refuel can take, by credits and by tank room.
 * Whole units only, rounded down, so the amount never exceeds what
 * validateRefuel accepts.
 */

/**
 * Units of fuel `credits` can buy, or 0 if the price is not positive.
 *
 * @param {number} credits
 * @param {number} pricePerUnit
 * @returns {number}
 * @internal
 */
export function calculateMaxAffordable(credits, pricePerUnit) {
  if (pricePerUnit <= 0) {
    return 0;
  }
  return Math.floor(credits / pricePerUnit);
}

/**
 * Units of fuel that fit in the tank.
 *
 * @param {number} currentFuel
 * @param {number} maxFuel - The ship's fuel capacity, from the game
 * @returns {number}
 * @internal
 */
export function calculateMaxCapacity(currentFuel, maxFuel) {
  return Math.floor(maxFuel - currentFuel);
}

/**
 * The most units of fuel the player can add, by credits and tank room.
 *
 * @param {number} currentFuel
 * @param {number} credits
 * @param {number} pricePerUnit
 * @param {number} maxFuel - The ship's fuel capacity, from the game
 * @returns {number}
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
