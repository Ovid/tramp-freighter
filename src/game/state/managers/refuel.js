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
 *
 * @property {function(number): void} updateCredits
 * @property {function(number): void} updateFuel
 * @property {function(): void} markDirty
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * Events that change what validateRefuel and getMaxRefuel read. A new read
 * there needs its event here, or the refuel panel goes stale;
 * event-lists-cover-reads.test.js checks.
 */
export const REFUEL_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.FUEL_CHANGED,
  EVENT_NAMES.FUEL_CAPACITY_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.DOCKED_CHANGED,
  // Location (the price) and NPC records (the discount)
  ...NPC_DISPLAY_EVENTS,
]);

/** @extends {BaseManager<RefuelCapabilities>} */
export class RefuelManager extends BaseManager {
  /**
   * Returns the price per unit of fuel at a system, before any NPC discount.
   *
   * @param {number} systemId
   * @returns {number}
   */
  getFuelPrice(systemId) {
    return getFuelPricePerUnit(systemId, this.capabilities.starData);
  }

  /**
   * Returns the local price per unit, before and after the best NPC discount.
   * validateRefuel and getMaxRefuel both price from here, so they can't
   * disagree.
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
   * Returns the most fuel the player can take here: whole units that fit the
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
   * Returns whether refuel would accept `amount`, and why not. cost is what
   * refuel charges, and fullCost is the price before the NPC discount, for
   * display.
   *
   * @param {number} amount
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
   * Buys `amount` units of fuel, or changes nothing and says why not. The price
   * is worked out here, so no caller can name its own.
   *
   * @param {number} amount
   * @returns {{ success: boolean, reason: string|null }}
   * @throws {Error} If the refuel would reduce fuel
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

    // Fail-safe for a bug seen but never reproduced or explained, in which
    // refueling a full tank reduced fuel
    if (newFuel < currentFuel) {
      throw new Error(
        `CRITICAL BUG: Refuel would reduce fuel from ${currentFuel} to ${newFuel}. ` +
          `Amount: ${amount}, MaxFuel: ${maxFuel}. This should never happen.`
      );
    }

    this.capabilities.updateCredits(credits - validation.cost);
    this.capabilities.updateFuel(newFuel);

    this.capabilities.markDirty();

    return { success: true, reason: null };
  }
}
