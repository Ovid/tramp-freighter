import {
  ALPHA_CENTAURI_SYSTEM_ID,
  ECONOMY_CONFIG,
  EVENT_NAMES,
  INTELLIGENCE_CONFIG,
  RESTRICTED_GOODS_CONFIG,
  SOL_SYSTEM_ID,
} from '@game/constants.js';
import { InformationBroker } from '@game/game-information-broker.js';
import { TradingSystem } from '@game/game-trading.js';
import {
  fenceAuthorityCost,
  fenceMultiplier,
} from '@game/utils/black-market.js';

import { BaseManager } from './base-manager.js';

/**
 * Trading Manager - Handles all trading operations and market conditions
 *
 * Responsibilities:
 * - Buy/sell transactions
 * - Price knowledge management
 * - Market conditions tracking
 * - Price calculations and snapshots
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').TradingCapabilities>}
 */
export class TradingManager extends BaseManager {
  /**
   * Returns whether buyGood would accept `quantity` units of `goodType`, and
   * why not.
   *
   * @param {string} goodType - Commodity to buy
   * @param {number} quantity - Units to buy
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateBuy(goodType, quantity) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return {
        valid: false,
        reason: 'Quantity must be a positive whole number',
      };
    }

    const price = this.getCurrentSystemPrices()[goodType];
    // A missing price would write NaN into credits permanently
    if (!Number.isFinite(price)) {
      return { valid: false, reason: 'This good has no market price' };
    }

    if (quantity * price > this.capabilities.getCredits()) {
      return { valid: false, reason: 'Insufficient credits' };
    }

    if (quantity > this.capabilities.getCargoRemaining()) {
      return { valid: false, reason: 'Not enough cargo space' };
    }

    return { valid: true, reason: null };
  }

  /**
   * Returns the most units of `goodType` the player can afford and fit, or 0
   * when the good has no market price.
   *
   * @param {string} goodType - Commodity to buy
   * @returns {number}
   */
  getMaxBuyQuantity(goodType) {
    const price = this.getCurrentSystemPrices()[goodType];
    if (!Number.isFinite(price) || price <= 0) return 0;
    return Math.max(
      0,
      Math.min(
        Math.floor(this.capabilities.getCredits() / price),
        this.capabilities.getCargoRemaining()
      )
    );
  }

  /**
   * Execute a purchase transaction at the system's locked market price.
   *
   * The price is read here rather than taken from the caller, so the charge
   * is always the price the trade panel shows and never a caller's number.
   *
   * @param {string} goodType - Commodity to buy
   * @param {number} quantity - Units to buy, a positive whole number
   * @returns {{success: boolean, reason?: string|null}}
   */
  buyGood(goodType, quantity) {
    const validation = this.validateBuy(goodType, quantity);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    const price = this.getCurrentSystemPrices()[goodType];
    const credits = this.capabilities.getCredits();
    const totalCost = quantity * price;

    // Pass current system and day for purchase metadata
    const currentSystemId = this.capabilities.getCurrentSystem();
    const currentSystemObj = this.capabilities.starData.find(
      (s) => s.id === currentSystemId
    );
    // Throw before any credits move, so a bad system costs nothing
    if (!currentSystemObj) {
      throw new Error(`Unknown current system: ${currentSystemId}`);
    }
    const currentSystemName = currentSystemObj.name;
    const currentDay = this.capabilities.getDaysElapsed();

    const newCargo = TradingSystem.recordCargoPurchase(
      this.capabilities.getShipCargo(),
      goodType,
      quantity,
      price,
      currentSystemId,
      currentSystemName,
      currentDay
    );
    this.capabilities.updateCredits(credits - totalCost);
    this.capabilities.updateCargo(newCargo);

    // Update market conditions: negative quantity creates deficit (raises prices)
    // Feature: deterministic-economy, Requirements 4.1, 4.2
    this.updateMarketConditions(currentSystemId, goodType, -quantity);

    // Persist immediately - trade transactions modify credits and cargo
    this.capabilities.markDirty();

    return { success: true };
  }

  /**
   * Returns whether sellGood would accept these arguments, and why not.
   *
   * @param {number} stackIndex - Index of the stack in the ship's cargo
   * @param {number} quantity - Units to sell
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateSell(stackIndex, quantity) {
    const cargo = this.capabilities.getShipCargo();

    if (!Number.isInteger(stackIndex) || !cargo[stackIndex]) {
      return { valid: false, reason: 'Invalid cargo stack' };
    }

    const stack = cargo[stackIndex];

    // Prevent players from selling cargo assigned to active missions
    if (stack.missionId) {
      return { valid: false, reason: 'Job cargo cannot be sold' };
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return {
        valid: false,
        reason: 'Quantity must be a positive whole number',
      };
    }

    const salePrice = this.getCurrentSystemPrices()[stack.good];
    // A missing price would write NaN into credits permanently
    if (!Number.isFinite(salePrice)) {
      return { valid: false, reason: 'This good has no market price' };
    }

    if (quantity > stack.qty) {
      return { valid: false, reason: 'Not enough quantity in stack' };
    }

    return { valid: true, reason: null };
  }

  /**
   * The per-unit price sellGood pays for a stack here. A trade NPC's
   * goodwill raises it for goods bought at another system. Goods bought
   * here never qualify, so buy-and-resell can't loop.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @returns {number} Credits per unit, rounded down
   */
  getSalePrice(stackIndex) {
    return this.getStackSalePrice(this.capabilities.getShipCargo()[stackIndex]);
  }

  /**
   * getSalePrice for a stack held anywhere, so the hidden compartment can
   * quote what its goods will earn once moved to the regular hold.
   *
   * @param {import('@game/state/game-state').CargoStack} stack - A cargo stack
   * @returns {number} Credits per unit, rounded down
   */
  getStackSalePrice(stack) {
    const marketPrice = this.getCurrentSystemPrices()[stack.good];
    if (!this._isImportedStack(stack) || !Number.isFinite(marketPrice)) {
      return marketPrice;
    }
    const { discount } = this.capabilities.getBestServiceDiscount('trade');
    return Math.floor(marketPrice * (1 + discount));
  }

  /**
   * Whether a stack was brought in from another system. Trade bonuses and
   * fences pay only for these, so buying and reselling here can't loop.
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
   * Execute a sale from a cargo stack at the system's locked market price.
   *
   * The price is read here rather than taken from the caller, so the payout
   * is always the price the trade panel shows and never a caller's number.
   *
   * @param {number} stackIndex - Index of the stack in the ship's cargo
   * @param {number} quantity - Units to sell
   * @returns {{success: false, reason: string|null} | {success: true, profitMargin: number, totalRevenue: number, playerReceives: number, withheld: number}}
   *   On success, withheld is the part of totalRevenue taken for debt and
   *   playerReceives is the rest
   */
  sellGood(stackIndex, quantity) {
    const validation = this.validateSell(stackIndex, quantity);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }
    return this._completeSale(
      stackIndex,
      quantity,
      this.getSalePrice(stackIndex)
    );
  }

  /**
   * What a fence here would pay for `quantity` units of a stack, and the
   * authority standing it costs, or null when no fence will deal.
   *
   * @param {number} stackIndex - Index in the ship's regular cargo
   * @param {number} quantity - Units to fence
   * @returns {{pricePerUnit: number, authorityCost: number} | null}
   */
  getFenceQuote(stackIndex, quantity) {
    if (!this.validateSell(stackIndex, quantity).valid) return null;
    const stack = this.capabilities.getShipCargo()[stackIndex];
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
      pricePerUnit: Math.floor(this.getStackSalePrice(stack) * multiplier),
      authorityCost: fenceAuthorityCost(quantity),
    };
  }

  /**
   * Sells to a fence at the quoted price and charges the quoted authority
   * standing. The price is computed here, never taken from a caller.
   *
   * @param {number} stackIndex - Index of the stack in the ship's cargo
   * @param {number} quantity - Units to fence
   * @returns {{success: false, reason: string|null} | {success: true, profitMargin: number, totalRevenue: number, playerReceives: number, withheld: number, authorityCost: number}}
   */
  fenceGood(stackIndex, quantity) {
    const validation = this.validateSell(stackIndex, quantity);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }
    const quote = this.getFenceQuote(stackIndex, quantity);
    if (!quote) {
      return { success: false, reason: 'No fence here will buy this' };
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
   * withholding, stats, achievements and market surplus applied the same way
   * for every kind of sale.
   *
   * @param {number} stackIndex - Index of the stack in the ship's cargo
   * @param {number} quantity - Units to sell, already validated
   * @param {number} unitPrice - Credits per unit, computed by this manager
   * @returns {{success: true, profitMargin: number, totalRevenue: number, playerReceives: number, withheld: number}}
   */
  _completeSale(stackIndex, quantity, unitPrice) {
    const cargo = this.capabilities.getShipCargo();
    const stack = cargo[stackIndex];

    const totalRevenue = quantity * unitPrice;
    const profitMargin = unitPrice - stack.buyPrice;

    // Apply Cole's lien withholding before crediting player
    const { withheld } = this.capabilities.applyTradeWithholding(totalRevenue);
    const playerReceives = totalRevenue - withheld;
    this.capabilities.updateCredits(
      this.capabilities.getCredits() + playerReceives
    );

    this.capabilities.updateStats('cargoHauled', quantity);
    this.capabilities.updateStats('creditsEarned', totalRevenue);
    this.capabilities.checkAchievements();

    this.capabilities.updateCargo(
      TradingSystem.removeFromCargoStack(cargo, stackIndex, quantity)
    );

    // Update market conditions: positive quantity creates surplus (lowers prices)
    // Feature: deterministic-economy, Requirements 4.1, 4.2
    const currentSystemId = this.capabilities.getCurrentSystem();
    this.updateMarketConditions(currentSystemId, stack.good, quantity);

    // Persist immediately - trade transactions modify credits and cargo
    this.capabilities.markDirty();

    return {
      success: true,
      profitMargin: profitMargin,
      totalRevenue,
      playerReceives,
      withheld,
    };
  }

  /**
   * Returns the number of stale bought-intelligence entries it removed from
   * price knowledge.
   *
   * @returns {number}
   */
  cleanupOldIntelligence() {
    return InformationBroker.cleanupOldIntelligence(
      this.capabilities.getOwnState().priceKnowledge
    );
  }

  /**
   * Stores the price snapshot taken on arrival at the current system.
   *
   * @param {Record<string, number>} prices - Price per commodity
   */
  setCurrentSystemPrices(prices) {
    this.capabilities.setCurrentSystemPrices(prices);
  }

  /**
   * Get locked prices for current system
   *
   * Returns the price snapshot taken when player arrived at current system.
   * These prices remain fixed until player leaves, preventing intra-system arbitrage.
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
   * Update market conditions for a system and commodity
   *
   * Tracks player trading activity to create local supply/demand effects.
   * Positive quantityDelta = surplus (player sold), negative = deficit (player bought).
   *
   * Uses sparse storage: system and commodity entries are created on-demand during first trade.
   * This keeps save files small by only tracking systems/commodities with active trading history.
   *
   * Feature: deterministic-economy, Requirements 4.1, 4.2, 9.2
   *
   * @param {number} systemId - System ID
   * @param {string} goodType - Commodity type
   * @param {number} quantityDelta - Quantity change (positive for sell, negative for buy)
   */
  updateMarketConditions(systemId, goodType, quantityDelta) {
    const ownState = this.capabilities.getOwnState();
    // marketConditions is guaranteed to exist after initialization
    // Create system entry if first trade at that system
    if (!ownState.marketConditions[systemId]) {
      ownState.marketConditions[systemId] = {};
    }

    // Create commodity entry if first trade of that commodity
    if (ownState.marketConditions[systemId][goodType] === undefined) {
      ownState.marketConditions[systemId][goodType] = 0;
    }

    // Add quantityDelta to existing value
    ownState.marketConditions[systemId][goodType] += quantityDelta;
  }

  /**
   * Apply market recovery to all market conditions
   *
   * Markets naturally recover toward equilibrium over time. Each day, surplus and deficit
   * values decay by 10% (multiply by 0.90). Insignificant values (abs < 1.0) are pruned
   * to keep save files small.
   *
   * Feature: deterministic-economy, Requirements 5.1, 5.2, 5.3, 5.4, 5.5
   *
   * @param {number} daysPassed - Number of days elapsed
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

    // Iterate over all systems
    for (const systemId in ownState.marketConditions) {
      const systemConditions = ownState.marketConditions[systemId];

      // Iterate over all commodities in this system
      for (const goodType in systemConditions) {
        // Apply exponential decay
        systemConditions[goodType] *= recoveryFactor;

        // Prune insignificant entries
        if (
          Math.abs(systemConditions[goodType]) <
          ECONOMY_CONFIG.MARKET_CONDITION_PRUNE_THRESHOLD
        ) {
          delete systemConditions[goodType];
        }
      }

      // Remove empty system entries
      if (Object.keys(systemConditions).length === 0) {
        delete ownState.marketConditions[systemId];
      }
    }
  }

  /**
   * Record visited prices for current system
   *
   * Called when Trade panel opens to update price knowledge with current,
   * accurate prices. This overwrites any existing information broker data
   * with "Visited" source data at the current day.
   *
   * The data ages naturally as time passes (lastVisit increments), so when
   * viewing this system later from another location, it will show how old
   * the visited data is.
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

    // Get current prices from the locked snapshot (already calculated on arrival)
    const currentPrices = this.getCurrentSystemPrices();

    // Update price knowledge with source "Visited" (lastVisit = 0 means current)
    this.updatePriceKnowledge(
      currentSystemId,
      currentPrices,
      0,
      INTELLIGENCE_CONFIG.SOURCES.VISITED
    );

    // Persist immediately - price knowledge update should be saved
    this.capabilities.markDirty();
  }

  /**
   * Update price knowledge for a system
   *
   * @param {number} systemId - System ID
   * @param {Record<string, number>|null} prices - Price per commodity; null
   *   for a system only seen from orbit
   * @param {number} lastVisit - Days since last visit (0 = current)
   * @param {string} source - Source of data: 'visited' or 'intelligence_broker'
   */
  updatePriceKnowledge(
    systemId,
    prices,
    lastVisit = 0,
    source = INTELLIGENCE_CONFIG.SOURCES.VISITED
  ) {
    const ownState = this.capabilities.getOwnState();
    // priceKnowledge is guaranteed to exist after initialization
    ownState.priceKnowledge[systemId] = {
      lastVisit: lastVisit,
      prices: prices ? { ...prices } : null,
      source: source,
    };

    this.capabilities.emit(EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED, {
      ...ownState.priceKnowledge,
    });
  }

  /**
   * Increment lastVisit counter for all systems in price knowledge
   *
   * Called automatically when time advances
   *
   * @param {number} days - Number of days to increment (default 1)
   */
  incrementPriceKnowledgeStaleness(days = 1) {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.priceKnowledge) {
      throw new Error('Invalid state: priceKnowledge missing from world state');
    }

    for (const systemId in ownState.priceKnowledge) {
      ownState.priceKnowledge[systemId].lastVisit += days;
    }

    this.capabilities.emit(EVENT_NAMES.PRICE_KNOWLEDGE_CHANGED, {
      ...ownState.priceKnowledge,
    });
  }

  /**
   * Recalculate prices for all systems in price knowledge with current day's fluctuations
   *
   * Called automatically when day advances to update all known prices with new daily
   * fluctuations and active event modifiers.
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

    // Recalculate prices for each system in price knowledge
    for (const systemIdStr in ownState.priceKnowledge) {
      const systemId = parseInt(systemIdStr);
      const system = starData.find((s) => s.id === systemId);

      if (system && ownState.priceKnowledge[systemId].prices !== null) {
        // Update prices while preserving lastVisit
        ownState.priceKnowledge[systemId].prices =
          TradingSystem.calculateSystemPrices(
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
  }

  /**
   * Get price knowledge database
   */
  getPriceKnowledge() {
    const ownState = this.capabilities.getOwnState();
    return ownState.priceKnowledge || {};
  }

  /**
   * Get known prices for a specific system
   *
   * @param {number} systemId
   * @returns {Record<string, number>|null}
   */
  getKnownPrices(systemId) {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.priceKnowledge) {
      throw new Error('Invalid state: priceKnowledge missing from world state');
    }
    return ownState.priceKnowledge[systemId]?.prices || null;
  }

  /**
   * Check if player has price knowledge for a system
   *
   * @param {number} systemId
   */
  hasVisitedSystem(systemId) {
    const ownState = this.capabilities.getOwnState();
    if (!ownState.priceKnowledge) {
      throw new Error('Invalid state: priceKnowledge missing from world state');
    }
    return ownState.priceKnowledge[systemId] !== undefined;
  }

  /**
   * Check if a good is restricted anywhere in the galaxy
   *
   * @param {string} goodType - The type of good to check
   * @returns {boolean} True if the good is restricted in any zone or core system
   */
  isGoodRestrictedAnywhere(goodType) {
    // Check all zone restrictions
    const zoneRestricted =
      RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS.safe.includes(goodType) ||
      RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS.contested.includes(goodType) ||
      RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS.dangerous.includes(goodType);

    // Check core system restrictions
    const coreSystemRestricted =
      RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED.includes(goodType);

    return zoneRestricted || coreSystemRestricted;
  }

  /**
   * Check if a good is restricted in a specific system
   *
   * @param {string} goodType - The type of good to check
   * @param {number} systemId - The system ID to check restrictions for
   * @returns {boolean} True if the good is restricted in this system
   */
  isGoodRestricted(goodType, systemId) {
    // Get the danger zone for this system
    const dangerZone = this.capabilities.getDangerZone(systemId);

    // Check zone-based restrictions
    const zoneRestricted =
      RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS[dangerZone]?.includes(
        goodType
      ) || false;

    // Check core system restrictions (Sol, Alpha Centauri)
    const coreSystemRestricted =
      (systemId === SOL_SYSTEM_ID || systemId === ALPHA_CENTAURI_SYSTEM_ID) &&
      RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED.includes(goodType);

    return zoneRestricted || coreSystemRestricted;
  }

  /**
   * Calculate sell price for a good in a specific system
   *
   * @param {string} goodType - The type of good to price
   * @param {number} systemId - The system ID to calculate price for
   * @param {number} basePrice - The base price before modifiers
   * @returns {number} The final sell price including any premium multipliers
   */
  calculateSellPrice(goodType, systemId, basePrice) {
    // Check if this good is restricted in this system
    const isRestricted = this.isGoodRestricted(goodType, systemId);

    if (isRestricted) {
      // In restricted zones, normal trade is blocked
      // Price calculation is irrelevant as trade won't be allowed
      return basePrice;
    }

    // Check if this good is restricted elsewhere (making it valuable here)
    const isRestrictedElsewhere = this.isGoodRestrictedAnywhere(goodType);

    if (isRestrictedElsewhere) {
      // Apply premium multiplier when selling restricted goods in legal zones
      return (
        basePrice * RESTRICTED_GOODS_CONFIG.PRICE_MULTIPLIERS.PREMIUM_MULTIPLIER
      );
    }

    // Normal pricing for non-restricted goods
    return basePrice;
  }

  /**
   * Check if a good can be sold in a specific system
   *
   * @param {string} goodType - The type of good to check
   * @param {number} systemId - The system ID to check
   * @param {boolean} hasBlackMarketContact - Whether player has black market contacts
   * @returns {boolean} True if the good can be sold in this system
   */
  canSellGood(goodType, systemId, hasBlackMarketContact) {
    const isRestricted = this.isGoodRestricted(goodType, systemId);

    if (isRestricted) {
      // In restricted zones, can only sell with black market contacts
      return hasBlackMarketContact;
    } else {
      // In legal zones, can always sell
      return true;
    }
  }
}
