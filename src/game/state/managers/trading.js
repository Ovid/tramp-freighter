/**
 * @fileoverview Carries out trades, and owns the market's memory: known prices
 * and local supply.
 */

import { FACTION_CONFIG } from '@game/constants/danger.js';
import {
  ECONOMY_CONFIG,
  INTELLIGENCE_CONFIG,
} from '@game/constants/economy.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { InformationBroker } from '@game/game-information-broker.js';
import { TradingSystem } from '@game/game-trading.js';
import {
  fenceAuthorityCost,
  fenceMultiplier,
} from '@game/utils/black-market.js';
import { floorCredits } from '@game/utils/credits.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { isRestrictedGood } from '@game/utils/restricted-goods.js';
import { standingChange } from '@game/utils/standing.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} TradingCapabilities
 *
 * @property {() => Pick<import('@game/state/game-state').WorldState, 'priceKnowledge'|'marketConditions'|'currentSystemPrices'>} getOwnState
 *   Returns: { priceKnowledge: state.world.priceKnowledge,
 *              marketConditions: state.world.marketConditions,
 *              currentSystemPrices: state.world.currentSystemPrices }
 *
 * @property {function(): number} getCredits
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {function(): number} getCargoRemaining
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 * @property {function(): number} getDaysElapsed
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 * @property {function(string): number} getFactionRep
 * @property {function(string, number, string): number} modifyFactionRep
 * @property {() => import('@game/state/game-state').EconomicEvent[]} getActiveEvents
 *
 * @property {function(number): void} updateCredits
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 * @property {(liened: number) => {withheld: number}} applyTradeWithholding - Returns Cole's cut of `liened` and counts it in the stats; the caller takes the money
 * @property {function(): void} checkAchievements
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * Events that change what the trade panel's getters read. The less obvious
 * ones: upgrades size the hidden hold, jobs bring passengers who take hold
 * space, faction standing sets the fence, NPC records set the trade discount,
 * and the market recovers with the day. A new read there needs its event
 * here, or the trade panel goes stale; event-lists-cover-reads.test.js
 * checks.
 */
export const TRADE_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.CARGO_CHANGED,
  EVENT_NAMES.CARGO_CAPACITY_CHANGED,
  EVENT_NAMES.HIDDEN_CARGO_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
  EVENT_NAMES.MISSIONS_CHANGED,
  EVENT_NAMES.LOCATION_CHANGED,
  EVENT_NAMES.DOCKED_CHANGED,
  EVENT_NAMES.FACTION_REP_CHANGED,
  EVENT_NAMES.NPCS_CHANGED,
  EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED,
  EVENT_NAMES.TIME_CHANGED,
]);

/** @extends {BaseManager<TradingCapabilities>} */
export class TradingManager extends BaseManager {
  /**
   * Returns whether buyGood would accept `quantity` units of `goodType`, and
   * why not.
   *
   * @param {string} goodType
   * @param {number} quantity
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateBuy(goodType, quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return {
        valid: false,
        ...refusal('game.trade.invalidQuantity'),
      };
    }

    const price = this.getCurrentSystemPrices()[goodType];
    // A missing price would write NaN into credits permanently
    if (price === undefined || !Number.isFinite(price)) {
      return { valid: false, ...refusal('game.trade.noMarketPrice') };
    }

    if (quantity * price > this.capabilities.getCredits()) {
      return { valid: false, ...refusal('game.trade.insufficientCredits') };
    }

    if (quantity > this.capabilities.getCargoRemaining()) {
      return { valid: false, ...refusal('game.trade.noCargoSpace') };
    }

    return { valid: true, reason: null };
  }

  /**
   * Returns the most units of `goodType` the player can afford and fit, or 0
   * when the good has no market price.
   *
   * @param {string} goodType
   * @returns {number}
   */
  getMaxBuyQuantity(goodType) {
    const price = this.getCurrentSystemPrices()[goodType];
    if (price === undefined || !Number.isFinite(price) || price <= 0) return 0;
    return Math.max(
      0,
      Math.min(
        Math.floor(this.capabilities.getCredits() / price),
        this.capabilities.getCargoRemaining()
      )
    );
  }

  /**
   * Buys at the system's locked market price, or changes nothing and says why
   * not. The price is read here rather than taken from the caller, so the
   * charge is always the price the trade panel shows.
   *
   * @param {import('@game/state/game-state').GoodId} goodType
   * @param {number} quantity
   * @returns {{success: boolean, reason?: string|null}}
   */
  buyGood(goodType, quantity) {
    const validation = this.validateBuy(goodType, quantity);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    const price = this.getCurrentSystemPrices()[goodType];
    // validateBuy has already turned away a good with no price
    if (price === undefined) throw new Error(`No market price for ${goodType}`);
    const credits = this.capabilities.getCredits();
    const totalCost = quantity * price;

    const currentSystemId = this.capabilities.getCurrentSystem();
    const currentSystemObj = this.capabilities.starData.find(
      (s) => s.id === currentSystemId
    );
    // Throw before any credits move, so a bad system costs nothing
    if (!currentSystemObj) {
      throw new Error(`Unknown current system: ${currentSystemId}`);
    }
    const currentDay = this.capabilities.getDaysElapsed();

    const newCargo = TradingSystem.recordCargoPurchase(
      this.capabilities.getShipCargo(),
      goodType,
      quantity,
      price,
      currentSystemId,
      currentDay
    );
    // The cargo write can refuse the hold, so it goes before the charge
    this.capabilities.updateCargo(newCargo);
    this.capabilities.updateCredits(credits - totalCost);

    this.updateMarketConditions(currentSystemId, goodType, -quantity);

    this.capabilities.markDirty();

    this.capabilities.emit(EVENT_NAMES.GOOD_BOUGHT, {
      restricted: this.isGoodRestricted(goodType, currentSystemId),
    });

    return { success: true };
  }

  /**
   * Returns whether sellGood would accept these arguments, and why not.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @param {number} quantity
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateSell(stackIndex, quantity) {
    const cargo = this.capabilities.getShipCargo();

    const stack = cargo[stackIndex];
    if (!Number.isInteger(stackIndex) || !stack) {
      return { valid: false, ...refusal('game.trade.invalidStack') };
    }

    if (stack.missionId) {
      return { valid: false, ...refusal('game.trade.jobCargo') };
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return {
        valid: false,
        ...refusal('game.trade.invalidQuantity'),
      };
    }

    const salePrice = this.getCurrentSystemPrices()[stack.good];
    if (!Number.isFinite(salePrice)) {
      return { valid: false, ...refusal('game.trade.noMarketPrice') };
    }

    if (quantity > stack.qty) {
      return { valid: false, ...refusal('game.trade.notEnoughInStack') };
    }

    return { valid: true, reason: null };
  }

  /**
   * Returns the credits per unit, rounded down, that sellGood pays for a stack
   * here. A trade NPC's goodwill raises it for imported goods only.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo, of a
   *   stack validateSell accepts
   * @returns {number}
   */
  getSalePrice(stackIndex) {
    const price = this.getStackSalePrice(this._stackAt(stackIndex));
    if (price === undefined) {
      throw new Error(`No market price for cargo stack ${stackIndex}`);
    }
    return price;
  }

  /**
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @returns {import('@game/state/game-state').CargoStack}
   */
  _stackAt(stackIndex) {
    const stack = this.capabilities.getShipCargo()[stackIndex];
    if (!stack) throw new Error(`No cargo stack at index ${stackIndex}`);
    return stack;
  }

  /**
   * Returns getSalePrice for a stack held anywhere, so the hidden compartment
   * can quote what its goods will earn once moved to the regular hold.
   *
   * @param {import('@game/state/game-state').CargoStack} stack
   * @returns {number|undefined} Credits per unit, rounded down; undefined
   *   when the good has no market here
   */
  getStackSalePrice(stack) {
    const marketPrice = this.getCurrentSystemPrices()[stack.good];
    if (
      marketPrice === undefined ||
      !this._isImportedStack(stack) ||
      !Number.isFinite(marketPrice)
    ) {
      return marketPrice;
    }
    const { discount } = this.capabilities.getBestServiceDiscount('trade');
    return floorCredits(marketPrice * (1 + discount));
  }

  /**
   * Returns whether a stack was brought in from another system. Trade bonuses
   * and fences pay only for these, so buying and reselling here can't loop.
   *
   * @param {import('@game/state/game-state').CargoStack} stack
   * @returns {boolean}
   */
  _isImportedStack(stack) {
    return (
      stack.buySystem !== undefined &&
      stack.buySystem !== this.capabilities.getCurrentSystem() &&
      !stack.missionId
    );
  }

  /**
   * Sells from a cargo stack at the system's locked market price, or changes
   * nothing and says why not. The price is read here rather than taken from the
   * caller, so the payout is always the price the trade panel shows.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @param {number} quantity
   * @returns {{success: false, reason: string|null} | {success: true, profitMargin: number, totalRevenue: number, playerReceives: number, withheld: number}}
   *   On success, withheld is Cole's cut of the profit, which does not reduce
   *   the debt, and playerReceives is the rest of totalRevenue
   */
  sellGood(stackIndex, quantity) {
    const validation = this.validateSell(stackIndex, quantity);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }
    return this._completeSale(
      stackIndex,
      quantity,
      this.getSalePrice(stackIndex)
    );
  }

  /**
   * Returns what a fence here would pay per unit for `quantity` units of a
   * stack, and the authority standing it costs, or null when no fence will
   * deal.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @param {number} quantity
   * @returns {{pricePerUnit: number, authorityCost: number} | null}
   */
  getFenceQuote(stackIndex, quantity) {
    if (!this.validateSell(stackIndex, quantity).valid) return null;
    const stack = this._stackAt(stackIndex);
    const multiplier = fenceMultiplier(
      this.capabilities.getFactionRep('outlaws')
    );
    if (
      multiplier === null ||
      !this._isImportedStack(stack) ||
      !this.isGoodRestricted(stack.good, this.capabilities.getCurrentSystem())
    ) {
      return null;
    }
    return {
      pricePerUnit: floorCredits(this.getSalePrice(stackIndex) * multiplier),
      // Standing stops at the floor, so quote only what can actually be lost
      authorityCost: -standingChange(
        this.capabilities.getFactionRep('authorities'),
        -fenceAuthorityCost(quantity),
        FACTION_CONFIG
      ),
    };
  }

  /**
   * Sells to a fence at the quoted price and charges the quoted authority
   * standing, or changes nothing and says why not. The price is computed here,
   * never taken from a caller.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @param {number} quantity
   * @returns {{success: false, reason: string|null} | {success: true, profitMargin: number, totalRevenue: number, playerReceives: number, withheld: number, authorityCost: number}}
   */
  fenceGood(stackIndex, quantity) {
    const validation = this.validateSell(stackIndex, quantity);
    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }
    const quote = this.getFenceQuote(stackIndex, quantity);
    if (!quote) {
      return { success: false, ...refusal('game.trade.noFence') };
    }
    const sale = this._completeSale(stackIndex, quantity, quote.pricePerUnit);
    this.capabilities.modifyFactionRep(
      'authorities',
      -quote.authorityCost,
      'fence sale'
    );
    return { ...sale, authorityCost: quote.authorityCost };
  }

  /**
   * Pays `unitPrice` for `quantity` units of an already validated stack, with
   * withholding, stats, achievements, and market surplus applied the same way
   * for every kind of sale.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @param {number} quantity
   * @param {number} unitPrice
   * @returns {{success: true, profitMargin: number, totalRevenue: number, playerReceives: number, withheld: number}}
   */
  _completeSale(stackIndex, quantity, unitPrice) {
    const cargo = this.capabilities.getShipCargo();
    const stack = this._stackAt(stackIndex);
    const imported = this._isImportedStack(stack);

    const totalRevenue = quantity * unitPrice;
    const profitMargin = unitPrice - stack.buyPrice;

    // The cargo write can refuse the hold, so it goes before any payment
    this.capabilities.updateCargo(
      TradingSystem.removeFromCargoStack(cargo, stackIndex, quantity)
    );

    // Cole's lien takes a share of the profit, so a thin or losing trade
    // isn't taxed into a loss
    const profit = Math.max(0, quantity * profitMargin);
    const { withheld } = this.capabilities.applyTradeWithholding(profit);
    const playerReceives = totalRevenue - withheld;
    this.capabilities.updateCredits(
      this.capabilities.getCredits() + playerReceives
    );

    this.capabilities.updateStats('cargoHauled', quantity);
    this.capabilities.updateStats('creditsEarned', totalRevenue);
    this.capabilities.checkAchievements();

    const currentSystemId = this.capabilities.getCurrentSystem();
    this.updateMarketConditions(currentSystemId, stack.good, quantity);

    this.capabilities.markDirty();

    this.capabilities.emit(EVENT_NAMES.GOOD_SOLD, { imported });

    return {
      success: true,
      profitMargin: profitMargin,
      totalRevenue,
      playerReceives,
      withheld,
    };
  }

  /**
   * Returns the number of entries it removed from price knowledge for being
   * older than INTELLIGENCE_CONFIG.MAX_AGE. Entries seen from orbit are kept.
   *
   * @returns {number}
   */
  cleanupOldIntelligence() {
    return InformationBroker.cleanupOldIntelligence(
      this.capabilities.getOwnState().priceKnowledge
    );
  }

  /**
   * Stores the price snapshot for the current system. Leaves
   * scheduling the save to the caller.
   *
   * @param {Record<string, number>} prices - Price per commodity
   */
  setCurrentSystemPrices(prices) {
    this.capabilities.getOwnState().currentSystemPrices = prices;
  }

  /**
   * Returns the prices locked on arrival at the current system, or after a
   * rescue there, which hold until the player leaves so that trading within a system can't move them.
   * Throws when there is no snapshot.
   *
   * @returns {Record<string, number>} Price per commodity
   */
  getCurrentSystemPrices() {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.currentSystemPrices) {
      throw new Error(
        'Invalid state: currentSystemPrices missing from world state'
      );
    }
    return ownState.currentSystemPrices;
  }

  /**
   * Shifts a system's supply of a good, which moves its price the other way.
   * Entries are created on first trade, so a save holds only what was traded.
   *
   * @param {number} systemId
   * @param {string} goodType
   * @param {number} quantityDelta - Positive when the player sold, negative
   *   when they bought
   */
  updateMarketConditions(systemId, goodType, quantityDelta) {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.marketConditions[systemId]) {
      ownState.marketConditions[systemId] = {};
    }

    if (ownState.marketConditions[systemId][goodType] === undefined) {
      ownState.marketConditions[systemId][goodType] = 0;
    }

    ownState.marketConditions[systemId][goodType] += quantityDelta;
    this.capabilities.markDirty();
  }

  /**
   * Decays every surplus and deficit toward zero by DAILY_RECOVERY_FACTOR a
   * day, and drops those under MARKET_CONDITION_PRUNE_THRESHOLD to keep saves
   * small.
   *
   * @param {number} daysPassed
   */
  applyMarketRecovery(daysPassed) {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.marketConditions) {
      throw new Error(
        'Invalid state: marketConditions missing from world state'
      );
    }

    const recoveryFactor = Math.pow(
      ECONOMY_CONFIG.DAILY_RECOVERY_FACTOR,
      daysPassed
    );

    for (const [systemId, systemConditions] of Object.entries(
      ownState.marketConditions
    )) {
      for (const [goodType, condition] of Object.entries(systemConditions)) {
        const decayed = condition * recoveryFactor;
        if (
          Math.abs(decayed) < ECONOMY_CONFIG.MARKET_CONDITION_PRUNE_THRESHOLD
        ) {
          delete systemConditions[goodType];
        } else {
          systemConditions[goodType] = decayed;
        }
      }

      if (Object.keys(systemConditions).length === 0) {
        delete ownState.marketConditions[Number(systemId)];
      }
    }
    this.capabilities.markDirty();
  }

  /**
   * Records the current system's locked prices as seen today, replacing any
   * information broker data for it.
   */
  recordVisitedPrices() {
    const currentSystemId = this.capabilities.getCurrentSystem();
    const starData = this.capabilities.starData;
    const currentSystem = starData.find((s) => s.id === currentSystemId);

    if (!currentSystem) {
      throw new Error(
        `Invalid game state: current system ID ${currentSystemId} not found in star data`
      );
    }

    const currentPrices = this.getCurrentSystemPrices();

    this.updatePriceKnowledge(
      currentSystemId,
      currentPrices,
      0,
      INTELLIGENCE_CONFIG.SOURCES.VISITED
    );

    this.capabilities.markDirty();
  }

  /**
   * Replaces what the player knows of a system's prices.
   *
   * @param {number} systemId
   * @param {Record<string, number>|null} prices - Price per commodity; null
   *   for a system only seen from orbit
   * @param {number} lastVisit - As in PriceKnowledgeEntry
   * @param {string} source - An INTELLIGENCE_CONFIG.SOURCES value
   */
  updatePriceKnowledge(
    systemId,
    prices,
    lastVisit = 0,
    source = INTELLIGENCE_CONFIG.SOURCES.VISITED
  ) {
    const ownState = this.capabilities.getOwnState();
    ownState.priceKnowledge[systemId] = {
      lastVisit: lastVisit,
      prices: prices ? { ...prices } : null,
      source: source,
    };

    this.capabilities.emit(EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED, {
      ...ownState.priceKnowledge,
    });
    this.capabilities.markDirty();
  }

  /**
   * Adds `days` to the age of every system's price knowledge.
   *
   * @param {number} days
   */
  incrementPriceKnowledgeStaleness(days = 1) {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.priceKnowledge) {
      throw new Error('Invalid state: priceKnowledge missing from world state');
    }

    for (const knowledge of Object.values(ownState.priceKnowledge)) {
      knowledge.lastVisit += days;
    }

    this.capabilities.emit(EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED, {
      ...ownState.priceKnowledge,
    });
    this.capabilities.markDirty();
  }

  /**
   * Reprices every known system for the current day, events, and market
   * conditions, leaving lastVisit alone. Throws if the world state lacks
   * activeEvents or marketConditions. A system only seen from orbit has no
   * prices and is skipped.
   */
  recalculatePricesForKnownSystems() {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.priceKnowledge) return;

    const currentDay = this.capabilities.getDaysElapsed();
    const activeEvents = this.capabilities.getActiveEvents();
    if (!activeEvents) {
      throw new Error('Invalid state: activeEvents missing from world state');
    }
    const marketConditions = ownState.marketConditions;
    if (!marketConditions) {
      throw new Error(
        'Invalid state: marketConditions missing from world state'
      );
    }

    const starData = this.capabilities.starData;

    for (const [systemIdStr, knowledge] of Object.entries(
      ownState.priceKnowledge
    )) {
      const systemId = parseInt(systemIdStr);
      const system = starData.find((s) => s.id === systemId);

      if (system && knowledge.prices !== null) {
        knowledge.prices = TradingSystem.calculateSystemPrices(
          system,
          currentDay,
          activeEvents,
          marketConditions
        );
      }
    }

    this.capabilities.emit(EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED, {
      ...ownState.priceKnowledge,
    });
    this.capabilities.markDirty();
  }

  getPriceKnowledge() {
    const ownState = this.capabilities.getOwnState();
    return ownState.priceKnowledge || {};
  }

  getMarketConditions() {
    return this.capabilities.getOwnState().marketConditions;
  }

  /**
   * @param {string} goodType
   * @param {number} systemId
   * @returns {boolean}
   */
  isGoodRestricted(goodType, systemId) {
    return isRestrictedGood(
      goodType,
      this.capabilities.getDangerZone(systemId),
      systemId
    );
  }
}
