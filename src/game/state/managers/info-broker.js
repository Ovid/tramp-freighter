import { INTELLIGENCE_CONFIG } from '@game/constants.js';
import { InformationBroker } from '@game/game-information-broker.js';
import { ceilCredits } from '@game/utils/credits.js';
import { hasShipEffect } from '@game/utils/ship-effects.js';

import { BaseManager } from './base-manager.js';

/**
 * Information Broker Manager - Handles intelligence trading system
 *
 * Responsibilities:
 * - Manage intelligence cost calculations
 * - Handle intelligence purchases
 * - Generate market rumors
 * - List available intelligence for connected systems
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').InfoBrokerCapabilities>}
 */
export class InfoBrokerManager extends BaseManager {
  /** @param {import('@game/state/capabilities.js').InfoBrokerCapabilities} capabilities */
  constructor(capabilities) {
    super(capabilities);
    this.starData = this.capabilities.starData;
    this.navigationSystem = this.capabilities.navigationSystem;
  }

  /**
   * Get intelligence cost for a system
   *
   * @param {number} systemId - Target system ID
   * @param {number} discount - Discount fraction (0-1); the result is rounded up
   * @returns {number} Cost in credits
   */
  getIntelligenceCost(systemId, discount = 0) {
    const priceKnowledge = this.capabilities.getPriceKnowledge();
    return InformationBroker.getIntelligenceCost(
      systemId,
      priceKnowledge,
      discount
    );
  }

  /**
   * Returns whether the player can buy intelligence for `systemId` at
   * `discount`. Refused for a system not on the star map, or whose prices
   * are already current.
   *
   * @param {number} systemId - Target system ID
   * @param {number} discount - Discount fraction (0-1)
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateIntelligencePurchase(systemId, discount = 0) {
    if (!this.starData.some((system) => system.id === systemId)) {
      return { valid: false, reason: 'System not found' };
    }
    if (this.capabilities.getPriceKnowledge()[systemId]?.lastVisit === 0) {
      return {
        valid: false,
        reason: 'Prices for this system are already current',
      };
    }
    return InformationBroker.validatePurchase(
      this.getIntelligenceCost(systemId, discount),
      this.capabilities.getCredits()
    );
  }

  /**
   * Purchase market intelligence for a system
   *
   * @param {number} systemId - Target system ID
   * @param {number} discount - Discount fraction (0-1), e.g. 0.15 for 15% off
   * @returns {{ success: boolean, reason: string|null }}
   */
  purchaseIntelligence(systemId, discount = 0) {
    const validation = this.validateIntelligencePurchase(systemId, discount);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }
    const priceEntry = InformationBroker.buildIntelligencePriceEntry(
      this.capabilities.getState(),
      systemId,
      this.starData
    );
    this.capabilities.updateCredits(
      this.capabilities.getCredits() -
        this.getIntelligenceCost(systemId, discount)
    );
    this.capabilities.updatePriceKnowledge(
      systemId,
      priceEntry.prices,
      priceEntry.lastVisit,
      priceEntry.source
    );
    this.capabilities.markDirty();

    return { success: true, reason: null };
  }

  /**
   * Returns the rumor price after `discount`, rounded up.
   *
   * @param {number} discount - Discount fraction (0-1)
   * @returns {number} Cost in credits
   */
  getRumorCost(discount = 0) {
    return ceilCredits(INTELLIGENCE_CONFIG.PRICES.RUMOR * (1 - discount));
  }

  /**
   * Returns whether the player can pay for a rumor at `discount`.
   *
   * @param {number} discount - Discount fraction (0-1)
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateRumorPurchase(discount = 0) {
    if (this.capabilities.getCredits() < this.getRumorCost(discount)) {
      return { valid: false, reason: 'Insufficient credits for rumor' };
    }
    return { valid: true, reason: null };
  }

  /**
   * Charges for a rumor and returns it as `rumor`.
   *
   * @param {number} discount - Discount fraction (0-1)
   * @returns {{success: false, reason: string|null} | {success: true, reason: null, rumor: string}}
   */
  purchaseRumor(discount = 0) {
    const validation = this.validateRumorPurchase(discount);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }
    this.capabilities.updateCredits(
      this.capabilities.getCredits() - this.getRumorCost(discount)
    );
    return { success: true, reason: null, rumor: this.generateRumor() };
  }

  /**
   * Generate a market rumor
   *
   * @returns {string} Rumor text
   */
  generateRumor() {
    const state = this.capabilities.getState();
    const purchaseCount = state.stats.rumorsPurchased || 0;
    const rumor = InformationBroker.generateRumor(
      state,
      this.starData,
      purchaseCount
    );
    this.capabilities.updateStats('rumorsPurchased', 1);
    this.capabilities.markDirty();
    return rumor;
  }

  /**
   * Get list of systems connected to current system with intelligence costs
   *
   * When Advanced Sensor Array upgrade is installed, includes active economic
   * events for connected systems.
   *
   * @returns {import('@game/state/game-state').IntelligenceListing[]}
   */
  listAvailableIntelligence() {
    if (!this.navigationSystem) {
      throw new Error('InfoBrokerManager has no NavigationSystem attached');
    }
    const priceKnowledge = this.capabilities.getPriceKnowledge();
    const currentSystemId = this.capabilities.getCurrentSystem();
    const activeEvents = this.capabilities.getActiveEvents();
    const hasAdvancedSensors = hasShipEffect(
      'eventVisibility',
      [],
      this.capabilities.getShipUpgrades()
    );

    return InformationBroker.listAvailableIntelligence(
      priceKnowledge,
      this.starData,
      currentSystemId,
      this.navigationSystem,
      activeEvents,
      hasAdvancedSensors
    );
  }
}
