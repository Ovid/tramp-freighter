import { ceilCredits } from '@game/utils/credits.js';
import { getFuelPricePerPercent } from '@game/utils/navigation-formulas.js';

import { BaseManager } from './base-manager.js';

/**
 * RefuelManager - Manages ship refueling operations
 *
 * Handles all refuel-related operations including:
 * - Fuel pricing calculations based on system distance from Sol
 * - Refuel transaction validation
 * - Refuel execution with safety checks
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').RefuelCapabilities>}
 */
export class RefuelManager extends BaseManager {
  /**
   * Calculate fuel price based on system distance from Sol
   *
   * Pricing tiers:
   * - Core systems (Sol, Alpha Centauri): Cheapest fuel
   * - Inner systems (<5 LY): Standard pricing
   * - Mid-range systems (5-10 LY): Higher pricing
   * - Outer systems (≥10 LY): Most expensive fuel
   *
   * @param {number} systemId - System ID to check
   * @returns {number} Fuel price per unit of fuel
   */
  getFuelPrice(systemId) {
    return getFuelPricePerPercent(systemId, this.capabilities.starData);
  }

  /**
   * Validate refuel transaction
   *
   * Checks:
   * - Amount is positive
   * - Refuel won't exceed fuel capacity
   * - Player has sufficient credits
   *
   * @param {number} currentFuel - Current fuel in units
   * @param {number} amount - Units of fuel to add
   * @param {number} credits - Player's current credits
   * @param {number} pricePerPercent - Fuel price per unit of fuel
   * @returns {{ valid: boolean, reason: string|null, cost: number }}
   */
  validateRefuel(currentFuel, amount, credits, pricePerPercent) {
    const totalCost = ceilCredits(amount * pricePerPercent);
    const maxFuel = this.capabilities.getFuelCapacity();

    if (amount <= 0) {
      return {
        valid: false,
        reason: 'Refuel amount must be positive',
        cost: totalCost,
      };
    }

    if (currentFuel + amount > maxFuel) {
      return {
        valid: false,
        reason: `Cannot refuel beyond ${maxFuel} fuel capacity`,
        cost: totalCost,
      };
    }

    if (totalCost > credits) {
      return {
        valid: false,
        reason: 'Insufficient credits for refuel',
        cost: totalCost,
      };
    }

    return {
      valid: true,
      reason: null,
      cost: totalCost,
    };
  }

  /**
   * Execute refuel transaction
   *
   * Validates the transaction, updates credits and fuel, and saves the game.
   * Includes safety checks to prevent fuel reduction bugs.
   *
   * @param {number} amount - Units of fuel to add
   * @param {number} discount - Discount fraction (0-1), e.g. 0.1 for 10% off. Cost is ceiled after discount.
   * @returns {{ success: boolean, reason: string|null }}
   * @throws {Error} If refuel would reduce fuel (critical bug detection)
   */
  refuel(amount, discount = 0) {
    const currentFuel = this.capabilities.getShipFuel();
    const credits = this.capabilities.getCredits();
    const systemId = this.capabilities.getCurrentSystem();
    const pricePerPercent = this.getFuelPrice(systemId);
    const effectivePrice =
      discount > 0 ? pricePerPercent * (1 - discount) : pricePerPercent;

    const validation = this.validateRefuel(
      currentFuel,
      amount,
      credits,
      effectivePrice
    );

    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    // Guard only: validation already rejects any overage
    const maxFuel = this.capabilities.getFuelCapacity();
    const newFuel = Math.min(currentFuel + amount, maxFuel);

    // SAFETY CHECK: Prevent fuel reduction bug
    // We experienced a non-reproducible bug where refueling at 100% fuel could reduce fuel.
    // This safety check remains in place until the root cause is identified and fixed.
    // The validation logic should prevent this, but this check provides a fail-safe.
    if (newFuel < currentFuel) {
      throw new Error(
        `CRITICAL BUG: Refuel would reduce fuel from ${currentFuel}% to ${newFuel}%. ` +
          `Amount: ${amount}, MaxFuel: ${maxFuel}. This should never happen.`
      );
    }

    this.capabilities.updateCredits(credits - validation.cost);
    this.capabilities.updateFuel(newFuel);

    // Persist immediately - refuel modifies credits and fuel
    this.capabilities.markDirty();

    return { success: true, reason: null };
  }
}
