/** @fileoverview Prices, checks, and carries out refueling. */

import { EVENT_NAMES } from '@game/event-names.js';
import { ceilCredits } from '@game/utils/credits.js';
import { getFuelPricePerUnit } from '@game/utils/navigation-formulas.js';
import { calculateMaxRefuel } from '@game/utils/refuel-limits.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';

import { BaseManager } from './base-manager.js';
import { NPC_DISPLAY_EVENTS } from './npc.js';

/**
 * @typedef {Object} RefuelCapabilities
 *
 * @property {function(): number} getShipFuel
 * @property {function(): number} getCredits
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getFuelCapacity
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 *
 * @property {function(number): void} updateCredits
 * @property {function(number): void} updateFuel
 * @property {function(): void} markDirty
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * Events that change what validateRefuel and getMaxRefuel read: fuel, tank
 * size and the upgrades it comes from, credits, location (the price) and NPC
 * records (the discount). A new read there needs its event here, or the
 * refuel panel goes stale; event-lists-cover-reads.test.js checks.
 */
export const REFUEL_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.FUEL_CHANGED,
  EVENT_NAMES.FUEL_CAPACITY_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.DOCKED_CHANGED,
  // Location (the price) comes with the NPC events
  ...NPC_DISPLAY_EVENTS,
]);

/**
 * RefuelManager - Manages ship refueling operations
 *
 * Handles all refuel-related operations including:
 * - Fuel pricing calculations based on system distance from Sol
 * - Refuel transaction validation
 * - Refuel execution with safety checks
 *
 * @extends {BaseManager<RefuelCapabilities>}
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
    return getFuelPricePerUnit(systemId, this.capabilities.starData);
  }

  /**
   * The local price per unit, before and after the best NPC discount. Both
   * validateRefuel and getMaxRefuel price from here, so they can't disagree.
   *
   * @returns {{basePrice: number, pricePerUnit: number}}
   */
  prices() {
    const { discount } = this.capabilities.getBestServiceDiscount('refuel');
    const basePrice = this.getFuelPrice(this.capabilities.getCurrentSystem());
    return {
      basePrice,
      pricePerUnit: discount > 0 ? basePrice * (1 - discount) : basePrice,
    };
  }

  /**
   * The most fuel the player can take here now: whole units that fit the
   * tank and that the credits cover at the discounted price.
   *
   * @returns {number}
   */
  getMaxRefuel() {
    return calculateMaxRefuel(
      this.capabilities.getShipFuel(),
      this.capabilities.getCredits(),
      this.prices().pricePerUnit,
      this.capabilities.getFuelCapacity()
    );
  }

  /**
   * Validate refuel transaction
   *
   * Checks:
   * - Amount is positive
   * - Refuel won't exceed fuel capacity
   * - Player has sufficient credits
   *
   * Fuel, credits and the NPC discount are read here, the same way refuel()
   * reads them, so the check prices exactly what the refuel charges.
   * fullCost is the price before the discount, for display.
   *
   * @param {number} amount - Units of fuel to add
   * @returns {{ valid: boolean, reason: string|null, cost: number, fullCost: number }}
   */
  validateRefuel(amount) {
    const currentFuel = this.capabilities.getShipFuel();
    const credits = this.capabilities.getCredits();
    const { basePrice, pricePerUnit } = this.prices();
    const fullCost = ceilCredits(amount * basePrice);
    const totalCost = ceilCredits(amount * pricePerUnit);
    const maxFuel = this.capabilities.getFuelCapacity();

    // Negated so NaN, which fails every comparison, is refused too
    if (!(amount > 0)) {
      return {
        valid: false,
        ...refusal('game.ship.refuel.notPositive'),
        cost: totalCost,
        fullCost,
      };
    }

    if (currentFuel + amount > maxFuel) {
      return {
        valid: false,
        ...refusal('game.ship.refuel.beyondCapacity', { max: maxFuel }),
        cost: totalCost,
        fullCost,
      };
    }

    if (totalCost > credits) {
      return {
        valid: false,
        ...refusal('game.ship.refuel.insufficientCredits'),
        cost: totalCost,
        fullCost,
      };
    }

    return {
      valid: true,
      reason: null,
      cost: totalCost,
      fullCost,
    };
  }

  /**
   * Execute refuel transaction
   *
   * Validates the transaction, updates credits and fuel, and saves the game.
   * Includes safety checks to prevent fuel reduction bugs.
   *
   * validateRefuel looks the NPC discount up, not the caller, so no
   * caller can name its own price. Cost is ceiled after the discount.
   *
   * @param {number} amount - Units of fuel to add
   * @returns {{ success: boolean, reason: string|null }}
   * @throws {Error} If refuel would reduce fuel (critical bug detection)
   */
  refuel(amount) {
    const currentFuel = this.capabilities.getShipFuel();
    const credits = this.capabilities.getCredits();
    const validation = this.validateRefuel(amount);

    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    // Guard only: validation already rejects any overage
    const maxFuel = this.capabilities.getFuelCapacity();
    const newFuel = Math.min(currentFuel + amount, maxFuel);

    // SAFETY CHECK: Prevent fuel reduction bug
    // We experienced a non-reproducible bug where refueling a full tank could reduce fuel.
    // This safety check remains in place until the root cause is identified and fixed.
    // The validation logic should prevent this, but this check provides a fail-safe.
    if (newFuel < currentFuel) {
      throw new Error(
        `CRITICAL BUG: Refuel would reduce fuel from ${currentFuel} to ${newFuel}. ` +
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
