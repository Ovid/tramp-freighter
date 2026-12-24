/**
 * @fileoverview Prices goods, and works out cargo stacks as they are bought
 * and sold. TradingManager carries out the trades.
 */

import { ceilCredits } from '@game/utils/credits.js';
import { refusal } from '@game/utils/refusal.js';
import { getRegion } from '@game/utils/regions.js';

import {
  BASE_PRICES,
  COMMODITY_TYPES,
  ECONOMY_CONFIG,
  REGION_TRADE,
} from './constants/economy.js';
import { calculateDistanceFromSol } from './utils/navigation-formulas.js';

// Lookups by a commodity name from saves or callers: a miss is undefined.
/** @type {Record<string, number|undefined>} */
const BASE_PRICE_BY_GOOD = BASE_PRICES;
/** @type {Record<string, number|undefined>} */
const TECH_BIAS_BY_GOOD = ECONOMY_CONFIG.TECH_BIASES;

/**
 * TradingSystem - Handles commodity trading, price calculations, and cargo management
 */
export class TradingSystem {
  /**
   * Calculate prices for all commodities at a given system.
   *
   * @param {import('@game/state/game-state').StarSystem} system - Star system object with id, x, y, z properties
   * @param {number} currentDay - Current game day for temporal price modifiers
   * @param {import('@game/state/game-state').EconomicEvent[]} activeEvents - Active economic events affecting prices
   * @param {import('@game/state/game-state').WorldState['marketConditions']} marketConditions - Market condition modifiers per system
   * @returns {Record<string, number>} Map of commodity type to integer price
   */
  static calculateSystemPrices(
    system,
    currentDay,
    activeEvents,
    marketConditions
  ) {
    /** @type {Record<string, number>} */
    const prices = {};
    for (const goodType of COMMODITY_TYPES) {
      prices[goodType] = TradingSystem.calculatePrice(
        goodType,
        system,
        currentDay,
        activeEvents,
        marketConditions
      );
    }
    return prices;
  }

  /**
   * Calculate price with deterministic modifiers (tech, temporal, local, events)
   *
   * Applies the complete deterministic economy formula:
   * P_final = round(P_base × M_tech × M_temporal × M_local × M_event)
   *
   * This replaces the old random-based system with predictable, simulation-based pricing.
   *
   * @param {string} goodType - Commodity type
   * @param {import('@game/state/game-state').StarSystem} system - Star system with coordinates and ID
   * @param {number} currentDay - Current game day for temporal modifier
   * @param {import('@game/state/game-state').EconomicEvent[]} activeEvents - Active economic events
   * @param {import('@game/state/game-state').WorldState['marketConditions']} marketConditions - Market saturation data: { [systemId]: { [goodType]: netQuantity } }
   * @returns {number} Final price in credits (rounded integer)
   */
  static calculatePrice(
    goodType,
    system,
    currentDay = 0,
    activeEvents = [],
    marketConditions = {}
  ) {
    const basePrice = BASE_PRICE_BY_GOOD[goodType];
    if (basePrice === undefined) {
      throw new Error(`Unknown good type: ${goodType}`);
    }

    if (!system || typeof system !== 'object') {
      throw new Error('System object required for price calculation');
    }

    // Check if an economic event overrides this commodity's price at this system.
    // IMPORTANT: All event modifiers must be > 1.0. A sub-1.0 modifier (e.g. 0.6)
    // would incorrectly trigger guaranteed-premium pricing instead of reducing prices.
    // Supply Glut (the only sub-1.0 event) was removed for this reason.
    const eventMod = TradingSystem.getEventModifier(
      system.id,
      goodType,
      activeEvents
    );
    if (eventMod !== 1.0) {
      // Capped at 1 so buying can't push the price above the event price. Goods
      // sold here can still be bought back cheaper, as at any market.
      const surplusMod = Math.min(
        1.0,
        TradingSystem.getLocalModifier(system.id, goodType, marketConditions)
      );
      return Math.round(TradingSystem.getEventPrice(goodType) * surplusMod);
    }

    // Calculate all modifiers (normal formula)
    const techLevel = TradingSystem.calculateTechLevel(system);
    const techMod = TradingSystem.getTechModifier(goodType, techLevel);
    const temporalMod = TradingSystem.getTemporalModifier(
      system.id,
      currentDay
    );
    const localMod = TradingSystem.getLocalModifier(
      system.id,
      goodType,
      marketConditions
    );

    const regionMod = TradingSystem.getRegionModifier(goodType, system);

    // Apply complete formula (no event modifier — it's been handled above)
    const price = basePrice * techMod * temporalMod * localMod * regionMod;
    return Math.round(price);
  }

  /**
   * @param {string} goodType
   * @param {import('@game/state/game-state').StarSystem} system
   * @returns {number} The system's region factor for the good: cheap, dear,
   *   or 1 when the good is neither or the system has no region
   */
  static getRegionModifier(goodType, system) {
    const region = getRegion(system);
    const trade = region && REGION_TRADE[region];
    if (!trade) return 1;
    if (goodType === trade.cheap) return ECONOMY_CONFIG.REGION_CHEAP_FACTOR;
    if (goodType === trade.dear) return ECONOMY_CONFIG.REGION_DEAR_FACTOR;
    return 1;
  }

  /**
   * @param {number} systemId
   * @param {string} goodType
   * @param {import('@game/state/game-state').EconomicEvent[]} activeEvents
   * @returns {number} The event's multiplier for the good, or 1.0 when none
   */
  static getEventModifier(systemId, goodType, activeEvents) {
    if (!Array.isArray(activeEvents)) {
      return 1.0;
    }

    const activeEvent = activeEvents.find(
      (event) => event.systemId === systemId
    );
    if (!activeEvent || !activeEvent.modifiers) {
      return 1.0;
    }

    return activeEvent.modifiers[goodType] || 1.0;
  }

  /**
   * Calculate technology level for a system based on distance from Sol
   *
   * Technology level represents the technological advancement of a system,
   * with Sol (distance 0) having the highest tech level (10.0) and frontier
   * systems at 21+ light years having the lowest tech level (1.0).
   *
   * Formula: TL = 10.0 - (9.0 × min(distance, 21) / 21)
   *
   * This creates a linear gradient where:
   * - Sol (0 LY): TL = 10.0
   * - Barnard's Star (~6 LY): TL ≈ 7.4
   * - Frontier (21+ LY): TL = 1.0
   *
   * @param {{x: number, y: number, z: number}} system - Star system with x, y, z coordinates
   * @returns {number} Technology level between 1.0 and 10.0
   */
  static calculateTechLevel(system) {
    const distance = calculateDistanceFromSol(system);
    const clampedDistance = Math.min(
      distance,
      ECONOMY_CONFIG.MAX_COORD_DISTANCE
    );
    const techLevel =
      ECONOMY_CONFIG.MAX_TECH_LEVEL -
      ((ECONOMY_CONFIG.MAX_TECH_LEVEL - ECONOMY_CONFIG.MIN_TECH_LEVEL) *
        clampedDistance) /
        ECONOMY_CONFIG.MAX_COORD_DISTANCE;
    return techLevel;
  }

  /**
   * Calculate tech modifier for a commodity based on technology level
   *
   * Tech modifier creates price differentials based on a commodity's tech bias
   * and the system's technology level. Commodities with negative bias (raw materials,
   * agricultural goods) are cheaper at low-tech systems, while commodities with
   * positive bias (electronics, medicine) are cheaper at high-tech systems.
   *
   * Formula: modifier = 1.0 + (bias × (TECH_LEVEL_MIDPOINT - TL) × TECH_MODIFIER_INTENSITY)
   *
   * At TL midpoint (5.0), all modifiers are 1.0 (neutral).
   * At TL 10.0 (Sol), negative bias commodities are expensive, positive bias are cheap.
   * At TL 1.0 (frontier), negative bias commodities are cheap, positive bias are expensive.
   *
   * Examples, at intensity 0.16:
   * - Electronics (bias +1.0) at Sol (TL 10.0): 1.0 + (1.0 × (5.0 - 10.0) × 0.16) = 0.2 (80% cheaper)
   * - Electronics (bias +1.0) at frontier (TL 1.0): 1.0 + (1.0 × (5.0 - 1.0) × 0.16) = 1.64 (64% more expensive)
   * - Ore (bias -0.8) at Sol (TL 10.0): 1.0 + (-0.8 × (5.0 - 10.0) × 0.16) = 1.64 (64% more expensive)
   * - Ore (bias -0.8) at frontier (TL 1.0): 1.0 + (-0.8 × (5.0 - 1.0) × 0.16) = 0.488 (51.2% cheaper)
   *
   * Nothing floors the result: an intensity of 0.2 or more prices electronics
   * at Sol at or below zero.
   *
   * @param {string} goodType - Commodity type (grain, ore, tritium, parts, medicine, electronics)
   * @param {number} techLevel - Technology level between 1.0 and 10.0
   * @returns {number} Tech modifier multiplier
   */
  static getTechModifier(goodType, techLevel) {
    if (typeof goodType !== 'string' || !goodType) {
      throw new Error(
        `Invalid goodType: expected non-empty string, got ${typeof goodType}`
      );
    }
    if (typeof techLevel !== 'number' || isNaN(techLevel)) {
      throw new Error(
        `Invalid techLevel: expected valid number, got ${isNaN(techLevel) ? 'NaN' : typeof techLevel}`
      );
    }

    const bias = TECH_BIAS_BY_GOOD[goodType];
    if (bias === undefined) {
      throw new Error(`Unknown good type: ${goodType}`);
    }

    const modifier =
      1.0 +
      bias *
        (ECONOMY_CONFIG.TECH_LEVEL_MIDPOINT - techLevel) *
        ECONOMY_CONFIG.TECH_MODIFIER_INTENSITY;
    return modifier;
  }

  /**
   * Calculate temporal modifier for price drift over time
   *
   * Temporal modifier creates smooth, predictable price oscillations using a sine wave.
   * Each system has a unique phase offset based on its ID, creating different price
   * cycles across the sector. This allows players to observe trends and plan multi-day
   * trading strategies.
   *
   * Formula: modifier = 1.0 + (amplitude × sin(2π × (day / period) + (systemId × 0.15)))
   *
   * The sine wave oscillates prices by ±15% (amplitude = 0.15) over a 30-day period.
   * The 2π multiplier ensures the wave completes exactly one cycle every 30 days.
   * System ID offset creates phase differences so systems reach peaks/troughs at different times.
   *
   * Examples:
   * - System 0, Day 0: 1.0 + (0.15 × sin(0 + 0)) = 1.0 (neutral)
   * - System 0, Day 7.5: 1.0 + (0.15 × sin(π/2)) = 1.15 (15% above baseline, peak)
   * - System 0, Day 15: 1.0 + (0.15 × sin(π)) = 1.0 (neutral, halfway)
   * - System 0, Day 22.5: 1.0 + (0.15 × sin(3π/2)) = 0.85 (15% below baseline, trough)
   * - System 0, Day 30: 1.0 + (0.15 × sin(2π)) = 1.0 (neutral, cycle complete)
   * - System 5, Day 0: 1.0 + (0.15 × sin(0 + 0.75)) ≈ 1.102 (different phase)
   *
   * @param {number} systemId - System identifier for phase offset
   * @param {number} currentDay - Current game day
   * @returns {number} Temporal modifier between 0.85 and 1.15
   */
  static getTemporalModifier(systemId, currentDay) {
    if (typeof systemId !== 'number') {
      throw new Error(
        `Invalid systemId: expected number, got ${typeof systemId}`
      );
    }
    if (typeof currentDay !== 'number' || isNaN(currentDay) || currentDay < 0) {
      throw new Error(
        `Invalid currentDay: expected non-negative number, got ${isNaN(currentDay) ? 'NaN' : currentDay}`
      );
    }

    const phase =
      (2 * Math.PI * currentDay) / ECONOMY_CONFIG.TEMPORAL_WAVE_PERIOD +
      systemId * ECONOMY_CONFIG.TEMPORAL_PHASE_OFFSET;
    const modifier = 1.0 + ECONOMY_CONFIG.TEMPORAL_AMPLITUDE * Math.sin(phase);
    return modifier;
  }

  /**
   * Calculate local modifier based on market saturation from player trading
   *
   * Local modifier creates dynamic price changes based on player buy/sell activity.
   * When the player sells goods at a system, a surplus is created that lowers prices.
   * When the player buys goods, a deficit is created that raises prices.
   * This prevents infinite exploitation of a single trade route and encourages
   * route rotation.
   *
   * Formula: modifier = clamp(1.0 - (surplus / MARKET_CAPACITY), LOCAL_MODIFIER_MIN, LOCAL_MODIFIER_MAX)
   *
   * Market conditions are stored as net quantity:
   * - Positive value = surplus (player sold goods) → prices decrease
   * - Negative value = deficit (player bought goods) → prices increase
   * - Zero or missing = no trading history → neutral modifier (1.0)
   *
   * The modifier is clamped between 0.25 and 2.0 to prevent negative prices
   * or infinite costs. At MARKET_CAPACITY (1000 units), the unclamped modifier
   * would be 0.0 (surplus) or 2.0 (deficit), but clamping ensures reasonable bounds.
   *
   * Examples:
   * - No trading history: modifier = 1.0 (neutral)
   * - Surplus of 200: modifier = 1.0 - (200 / 1000) = 0.8 (20% cheaper)
   * - Surplus of 1000: modifier = clamp(1.0 - 1.0, 0.25, 2.0) = 0.25 (75% cheaper, clamped)
   * - Deficit of 200: modifier = 1.0 - (-200 / 1000) = 1.2 (20% more expensive)
   * - Deficit of 1000: modifier = clamp(1.0 - (-1.0), 0.25, 2.0) = 2.0 (100% more expensive, clamped)
   *
   * @param {number} systemId - System identifier
   * @param {string} goodType - Commodity type
   * @param {import('@game/state/game-state').WorldState['marketConditions']} marketConditions - Market conditions data structure: { [systemId]: { [goodType]: netQuantity } }
   * @returns {number} Local modifier between 0.25 and 2.0
   */
  static getLocalModifier(systemId, goodType, marketConditions) {
    if (typeof systemId !== 'number') {
      throw new Error(
        `Invalid systemId: expected number, got ${typeof systemId}`
      );
    }
    if (typeof goodType !== 'string' || !goodType) {
      throw new Error(
        `Invalid goodType: expected non-empty string, got ${typeof goodType}`
      );
    }

    const surplus = marketConditions?.[systemId]?.[goodType] ?? 0;
    const modifier = 1.0 - surplus / ECONOMY_CONFIG.MARKET_CAPACITY;
    const clampedModifier = Math.max(
      ECONOMY_CONFIG.LOCAL_MODIFIER_MIN,
      Math.min(ECONOMY_CONFIG.LOCAL_MODIFIER_MAX, modifier)
    );
    return clampedModifier;
  }

  /**
   * Calculate the highest price a commodity could naturally reach at any system.
   *
   * Uses the worst-case tech modifier (the tech level that maximizes price
   * for this commodity's bias) and peak temporal oscillation (1.15).
   * Local modifier is excluded since it's player-driven.
   *
   * @param {string} goodType - Commodity type
   * @returns {number} Galaxy max normal price (rounded integer)
   */
  static getGalaxyMaxNormalPrice(goodType) {
    const basePrice = BASE_PRICE_BY_GOOD[goodType];
    if (basePrice === undefined) {
      throw new Error(`Unknown good type: ${goodType}`);
    }

    const bias = TECH_BIAS_BY_GOOD[goodType];
    if (bias === undefined) {
      throw new Error(`Unknown good type: ${goodType}`);
    }
    // Worst-case tech level: frontier (1.0) for positive bias, core (10.0) for negative bias
    const worstTechLevel =
      bias > 0 ? ECONOMY_CONFIG.MIN_TECH_LEVEL : ECONOMY_CONFIG.MAX_TECH_LEVEL;
    const techMod = TradingSystem.getTechModifier(goodType, worstTechLevel);
    const peakTemporal = 1.0 + ECONOMY_CONFIG.TEMPORAL_AMPLITUDE;

    // The event price must stay above regional normal prices too
    const isDearSomewhere = Object.values(REGION_TRADE).some(
      (trade) => trade.dear === goodType
    );
    const regionMod = isDearSomewhere ? ECONOMY_CONFIG.REGION_DEAR_FACTOR : 1;

    return ceilCredits(basePrice * techMod * peakTemporal * regionMod);
  }

  /**
   * Returns the event price of `goodType` before the player's own sales
   * lower it: galaxyMaxNormalPrice times EVENT_PREMIUM, above the highest
   * price the good reaches anywhere without an event.
   *
   * @param {string} goodType - Commodity type
   * @returns {number} Event price (rounded integer)
   */
  static getEventPrice(goodType) {
    const maxNormal = TradingSystem.getGalaxyMaxNormalPrice(goodType);
    return ceilCredits(maxNormal * ECONOMY_CONFIG.EVENT_PREMIUM);
  }

  /**
   * @param {number} credits
   * @param {number} cargoSpace
   * @param {number} quantity
   * @param {number} price
   * @returns {{ valid: boolean, reason?: string }}
   */
  static validatePurchase(credits, cargoSpace, quantity, price) {
    const totalCost = quantity * price;

    if (totalCost > credits) {
      return {
        valid: false,
        ...refusal('game.trade.insufficientCredits'),
      };
    }

    if (quantity > cargoSpace) {
      return {
        valid: false,
        ...refusal('game.trade.noCargoSpace'),
      };
    }

    return { valid: true };
  }

  /**
   * @param {import('@game/state/game-state').CargoStack[]} cargo
   * @param {number} stackIndex
   * @param {number} quantity
   * @returns {{ valid: boolean, reason?: string }}
   */
  static validateSale(cargo, stackIndex, quantity) {
    const stack = Array.isArray(cargo) ? cargo[stackIndex] : undefined;
    if (!stack) {
      return {
        valid: false,
        ...refusal('game.trade.invalidStack'),
      };
    }
    if (quantity > stack.qty) {
      return {
        valid: false,
        ...refusal('game.trade.notEnoughInStack'),
      };
    }

    return { valid: true };
  }

  /**
   * Records a cargo purchase with full metadata
   *
   * Creates a new cargo entry with purchase details including:
   * - good: Commodity type
   * - qty: Quantity purchased
   * - buyPrice: Price per unit
   * - buySystem: System ID where purchased
   * - buyDate: Game day when purchased
   *
   * Stack consolidation: Cargo with matching good type, price and buy system is
   * consolidated into a single stack. The system must match so goods bought
   * here never join a stack imported from elsewhere, which would earn them a
   * trade NPC's import bonus. The date is preserved from the first purchase
   * that created the stack.
   *
   * Feature: ship-personality, Property 6: Cargo Purchase Metadata Completeness
   * Validates: Requirements 5.6
   *
   * @param {import('@game/state/game-state').CargoStack[]} cargo - Current cargo array
   * @param {import('@game/state/game-state').GoodId} goodType - Commodity type
   * @param {number} quantity - Quantity purchased
   * @param {number} price - Price per unit
   * @param {number} systemId - System ID where purchased
   * @param {number} day - Game day when purchased
   * @returns {import('@game/state/game-state').CargoStack[]} Updated cargo array
   */
  static recordCargoPurchase(cargo, goodType, quantity, price, systemId, day) {
    // Stack consolidation: match on good type, price and buy system.
    // The buy date is preserved from the first purchase that created the stack.
    const existingStackIndex = cargo.findIndex(
      (stack) =>
        stack.good === goodType &&
        stack.buyPrice === price &&
        stack.buySystem === systemId
    );
    const existing = cargo[existingStackIndex];

    if (existing) {
      // Consolidate with existing stack - preserve original metadata
      const updatedCargo = [...cargo];
      updatedCargo[existingStackIndex] = {
        ...existing,
        qty: existing.qty + quantity,
      };
      return updatedCargo;
    }

    // Create new stack with complete metadata
    const newStack = {
      good: goodType,
      qty: quantity,
      buyPrice: price,
      buySystem: systemId,
      buyDate: day,
    };

    return [...cargo, newStack];
  }

  /**
   * Removes stack entirely if quantity reaches zero. Returns a new hold and a
   * new stack: holds in state have been announced, and subscribers keep them.
   *
   * @param {import('@game/state/game-state').CargoStack[]} cargo
   * @param {number} stackIndex
   * @param {number} quantity
   * @returns {import('@game/state/game-state').CargoStack[]}
   */
  static removeFromCargoStack(cargo, stackIndex, quantity) {
    const stack = cargo[stackIndex];
    if (!stack) throw new Error(`No cargo stack at index ${stackIndex}`);
    const remaining = stack.qty - quantity;
    return remaining > 0
      ? cargo.map((s, i) => (i === stackIndex ? { ...s, qty: remaining } : s))
      : cargo.filter((_, i) => i !== stackIndex);
  }
}
