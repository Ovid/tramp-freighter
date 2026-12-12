import { SHIP_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { passengerCargoUsed, tradeCargoUsed } from '@game/utils/cargo-space.js';

import { BaseManager } from './base-manager.js';

/**
 * StateManager - Core state access and mutation operations
 *
 * Handles basic state queries and updates for player, ship, and cargo.
 * Provides the fundamental state operations that other managers build upon.
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').StateManagerCapabilities>}
 */
export class StateManager extends BaseManager {
  // ========================================================================
  // STATE QUERIES
  // ========================================================================

  /**
   * Returns the whole game state as a read-only view (GameCoordinator.getState).
   * @returns {import('@game/state/game-state').GameState|null}
   */
  getState() {
    return this.capabilities.getState();
  }

  /**
   * Returns the player record as a read-only view.
   * @returns {import('@game/state/game-state').PlayerState}
   */
  getPlayer() {
    return this.capabilities.getPlayer();
  }

  /**
   * Returns the ship record as a read-only view.
   * @returns {import('@game/state/game-state').ShipState}
   */
  getShip() {
    return this.capabilities.getShip();
  }

  /**
   * Calculate total cargo space used (trade cargo + passenger space)
   * @returns {number} Total cargo units used
   */
  getCargoUsed() {
    const tradeCargo = this.getTradeCargoUsed();
    const passengerSpace = this.getPassengerCargoUsed();
    return tradeCargo + passengerSpace;
  }

  /**
   * Calculate cargo space used by trade goods only (for pirate tribute calculations)
   * @returns {number} Trade cargo units used
   */
  getTradeCargoUsed() {
    return tradeCargoUsed(this.capabilities.getShipCargo());
  }

  /**
   * Calculate cargo space consumed by active passenger missions
   * @returns {number} Passenger cargo units used
   */
  getPassengerCargoUsed() {
    return passengerCargoUsed(this.capabilities.getActiveMissions());
  }

  /**
   * Calculate remaining cargo space
   * @returns {number} Available cargo units
   */
  getCargoRemaining() {
    return this.capabilities.getShipCargoCapacity() - this.getCargoUsed();
  }

  // ========================================================================
  // STATE MUTATIONS
  // ========================================================================

  /**
   * Update player credits and emit event
   * @param {number} newCredits - New credit amount
   */
  updateCredits(newCredits) {
    this.capabilities.setPlayerCredits(newCredits);
    this.capabilities.emit(EVENT_NAMES.CREDITS_CHANGED, newCredits);
  }

  /**
   * Add to a lifetime stat counter. Older saves without stats are left alone.
   * @param {keyof import('@game/state/game-state').Stats} key - Stat name
   * @param {number} delta - Amount to add
   */
  updateStats(key, delta) {
    const stats = this.capabilities.getOwnState().stats;
    if (stats) {
      stats[key] = (stats[key] || 0) + delta;
    }
  }

  /**
   * Update player debt and emit event
   * @param {number} newDebt - New debt amount
   */
  updateDebt(newDebt) {
    this.capabilities.setPlayerDebt(newDebt);
    this.capabilities.emit(EVENT_NAMES.DEBT_CHANGED, newDebt);
  }

  /**
   * Update ship fuel with validation and emit event
   * @param {number} newFuel - New fuel in units
   */
  updateFuel(newFuel) {
    // Get fuel capacity from ship manager
    const maxFuel = this.capabilities.getFuelCapacity();

    if (newFuel < SHIP_CONFIG.CONDITION_BOUNDS.MIN || newFuel > maxFuel) {
      throw new Error(
        `Invalid fuel value: ${newFuel}. Fuel must be between ${SHIP_CONFIG.CONDITION_BOUNDS.MIN} and ${maxFuel}.`
      );
    }

    this.capabilities.setShipFuel(newFuel);
    this.capabilities.emit(EVENT_NAMES.FUEL_CHANGED, newFuel);
  }

  /**
   * Stores a copy of each stack in `newCargo` as the hold and announces it.
   * @param {import('@game/state/game-state').CargoStack[]} newCargo - New cargo array; its stacks may be read-only views
   */
  updateCargo(newCargo) {
    /** @type {Array<keyof import('@game/state/game-state').CargoStack>} */
    const requiredFields = ['good', 'qty', 'buyPrice'];
    newCargo.forEach((item, i) => {
      const missing = requiredFields.filter((f) => item[f] === undefined);
      if (missing.length > 0) {
        // Always printed: an incomplete stack is a bug in its caller
        console.warn(
          `Cargo item ${i} missing required fields:`,
          missing.join(', '),
          item
        );
      }
    });
    const hold = newCargo.map((stack) => ({ ...stack }));
    this.capabilities.setShipCargo(hold);
    this.capabilities.emit(EVENT_NAMES.CARGO_CHANGED, hold);
  }

  // ========================================================================
  // DIRECT SETTERS (DEV MODE)
  // ========================================================================

  /**
   * Set credits directly (dev mode only)
   * @param {number} amount - New credit amount
   */
  setCredits(amount) {
    this.updateCredits(amount);
  }

  /**
   * Set debt directly (dev mode only)
   * @param {number} amount - New debt amount
   */
  setDebt(amount) {
    this.updateDebt(amount);
  }

  /**
   * Set fuel directly (dev mode only)
   * @param {number} amount - New fuel in units
   */
  setFuel(amount) {
    this.updateFuel(amount);
  }
}
