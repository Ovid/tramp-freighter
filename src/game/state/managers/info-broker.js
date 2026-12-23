/** @fileoverview Sells market intelligence and rumors to the player. */

import { INTELLIGENCE_CONFIG } from '@game/constants/economy.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { InformationBroker } from '@game/game-information-broker.js';
import { ceilCredits } from '@game/utils/credits.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { hasShipEffect } from '@game/utils/ship-effects.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} InfoBrokerCapabilities
 *
 * @property {() => import('@game/state/game-state').GameState} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js); the
 *   broker's rumor and price builders read player, world, meta and stats
 * @property {() => Record<number, import('@game/state/game-state').PriceKnowledgeEntry>} getPriceKnowledge
 *   Returns: state.world.priceKnowledge
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').EconomicEvent[]} getActiveEvents
 *   Returns: state.world.activeEvents
 * @property {function(): number} getCurrentSystem
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 *
 * @property {function(): void} markDirty
 * @property {import('@game/state/game-state').StarSystem[]} starData
 * @property {import('@game/state/game-state').Wormhole[]} wormholeData
 * @property {() => import('@game/game-navigation.js').NavigationSystem} getNavigationSystem
 *   The game's own, built from the same starData and wormholeData
 * @property {function(number): void} updateCredits
 * @property {(systemId: number, prices: Record<string, number>|null, lastVisit: number, source: string) => void} updatePriceKnowledge
 *   Delegates to TradingManager
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 */

/**
 * Events that change what the intelligence costs, checks and listing read:
 * price knowledge, credits, location, active events, the NPC records behind
 * the intel discount, and the quirks and upgrades that reveal events. A new read there needs its event here, or the
 * broker's offers go stale.
 */
export const INFO_BROKER_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED,
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.LOCATION_CHANGED,
  EVENT_NAMES.DOCKED_CHANGED,
  EVENT_NAMES.ACTIVE_EVENTS_CHANGED,
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.QUIRKS_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
]);

/**
 * Information Broker Manager - Handles intelligence trading system
 *
 * Responsibilities:
 * - Manage intelligence cost calculations
 * - Handle intelligence purchases
 * - Generate market rumors
 * - List available intelligence for connected systems
 *
 * @extends {BaseManager<InfoBrokerCapabilities>}
 */
export class InfoBrokerManager extends BaseManager {
  /** @param {InfoBrokerCapabilities} capabilities */
  constructor(capabilities) {
    super(capabilities);
    this.starData = this.capabilities.starData;
  }

  /**
   * Discount from the best intel NPC here. Looked up rather than taken from
   * the caller, so no caller can name its own price.
   *
   * @returns {number} Fraction (0-1)
   */
  #discount() {
    return this.capabilities.getBestServiceDiscount('intel').discount;
  }

  /**
   * Get intelligence cost for a system
   *
   * @param {number} systemId - Target system ID
   * @returns {number} Cost in credits
   */
  getIntelligenceCost(systemId) {
    const priceKnowledge = this.capabilities.getPriceKnowledge();
    return InformationBroker.getIntelligenceCost(
      systemId,
      priceKnowledge,
      this.#discount()
    );
  }

  /**
   * Returns whether the player can buy intelligence for `systemId`. Refused for a system not on the star map, or whose prices
   * are already current.
   *
   * @param {number} systemId - Target system ID
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateIntelligencePurchase(systemId) {
    if (!this.starData.some((system) => system.id === systemId)) {
      return { valid: false, ...refusal('game.broker.systemNotFound') };
    }
    if (this.capabilities.getPriceKnowledge()[systemId]?.lastVisit === 0) {
      return {
        valid: false,
        ...refusal('game.broker.pricesCurrent'),
      };
    }
    return InformationBroker.validatePurchase(
      this.getIntelligenceCost(systemId),
      this.capabilities.getCredits()
    );
  }

  /**
   * Purchase market intelligence for a system
   *
   * @param {number} systemId - Target system ID
   * @returns {{ success: boolean, reason: string|null }}
   */
  purchaseIntelligence(systemId) {
    const validation = this.validateIntelligencePurchase(systemId);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }
    const priceEntry = InformationBroker.buildIntelligencePriceEntry(
      this.capabilities.getState(),
      systemId,
      this.starData,
      this.capabilities.getState().meta.seed
    );
    this.capabilities.updateCredits(
      this.capabilities.getCredits() - this.getIntelligenceCost(systemId)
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
   * Returns the rumor price after any NPC discount, rounded up.
   *
   * @returns {number} Cost in credits
   */
  getRumorCost() {
    return ceilCredits(
      INTELLIGENCE_CONFIG.PRICES.RUMOR * (1 - this.#discount())
    );
  }

  /**
   * Returns whether the player can pay for a rumor.
   *
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateRumorPurchase() {
    if (this.capabilities.getCredits() < this.getRumorCost()) {
      return { valid: false, ...refusal('game.broker.cannotAffordRumor') };
    }
    return { valid: true, reason: null };
  }

  /**
   * Charges for a rumor and returns it as `rumor`.
   *
   * @returns {{success: false, reason: string|null} | {success: true, reason: null, rumor: import('@game/state/game-state').Rumor}}
   */
  purchaseRumor() {
    const validation = this.validateRumorPurchase();
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }
    this.capabilities.updateCredits(
      this.capabilities.getCredits() - this.getRumorCost()
    );
    return { success: true, reason: null, rumor: this.generateRumor() };
  }

  /**
   * Generate a market rumor
   *
   * @returns {import('@game/state/game-state').Rumor}
   */
  generateRumor() {
    const state = this.capabilities.getState();
    const purchaseCount = state.stats.rumorsPurchased || 0;
    const rumor = InformationBroker.generateRumor(
      state,
      this.starData,
      this.capabilities.wormholeData,
      purchaseCount,
      state.meta.seed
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
    const priceKnowledge = this.capabilities.getPriceKnowledge();
    const currentSystemId = this.capabilities.getCurrentSystem();
    const activeEvents = this.capabilities.getActiveEvents();
    const hasAdvancedSensors = hasShipEffect(
      'eventVisibility',
      this.capabilities.getShipQuirks(),
      this.capabilities.getShipUpgrades()
    );

    return InformationBroker.listAvailableIntelligence(
      priceKnowledge,
      this.starData,
      currentSystemId,
      this.capabilities.getNavigationSystem(),
      activeEvents,
      hasAdvancedSensors
    );
  }
}
