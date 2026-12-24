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

export class TradingSystem {
  /**
   * Returns today's price of every commodity at a system.
   *
   * @param {import('@game/state/game-state').StarSystem} system
   * @param {number} currentDay
   * @param {import('@game/state/game-state').EconomicEvent[]} activeEvents
   * @param {import('@game/state/game-state').WorldState['marketConditions']} marketConditions
   * @returns {Record<string, number>}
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
   * Returns the price in whole credits. It is the same for the same arguments:
   * nothing here is random. An event on the good replaces the usual price with
   * getEventPrice, which only the player's own sales can lower.
   *
   * @param {string} goodType
   * @param {import('@game/state/game-state').StarSystem} system
   * @param {number} currentDay
   * @param {import('@game/state/game-state').EconomicEvent[]} activeEvents
   * @param {import('@game/state/game-state').WorldState['marketConditions']} marketConditions
   * @returns {number}
   * @throws {Error} If the good is unknown or there is no system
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

    // Any modifier but 1 brings the event price, whatever its size, so an event
    // meant to lower a price (a modifier under 1) would raise it instead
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
   * Returns the system's tech level: MAX_TECH_LEVEL at Sol, falling linearly to
   * MIN_TECH_LEVEL at MAX_COORD_DISTANCE light years and beyond.
   *
   * @param {{x: number, y: number, z: number}} system
   * @returns {number}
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
   * Returns the price multiplier a tech level gives the good: 1 at
   * TECH_LEVEL_MIDPOINT. A good with a positive tech bias (electronics,
   * medicine) is cheaper at high-tech systems, and one with a negative bias
   * (raw materials, farm goods) at low-tech ones.
   *
   * Nothing floors the result: a TECH_MODIFIER_INTENSITY of 0.2 or more prices
   * electronics at Sol at or below zero.
   *
   * @param {string} goodType
   * @param {number} techLevel
   * @returns {number}
   * @throws {Error} If the good is unknown or `techLevel` is not a number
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
   * Returns the price multiplier for the day: a sine wave around 1, of height
   * TEMPORAL_AMPLITUDE and a cycle of TEMPORAL_WAVE_PERIOD days. The system's id
   * shifts the wave, so systems peak on different days.
   *
   * @param {number} systemId
   * @param {number} currentDay
   * @returns {number}
   * @throws {Error} If `systemId` is not a number, or `currentDay` is not a
   *   number or is negative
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
   * Returns the price multiplier left by the player's own trading, which stops
   * one route being worked forever. Market conditions hold net units: positive
   * is a surplus the player sold, which lowers the price, and negative is a
   * deficit the player bought, which raises it. With no trades it is 1.
   *
   * @param {number} systemId
   * @param {string} goodType
   * @param {import('@game/state/game-state').WorldState['marketConditions']} marketConditions
   * @returns {number} From LOCAL_MODIFIER_MIN to LOCAL_MODIFIER_MAX
   * @throws {Error} If `systemId` is not a number or `goodType` is not a
   *   non-empty string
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
   * Returns the most a good could cost at any system with no event, in whole
   * credits. Leaves out getLocalModifier, since the player drives that.
   *
   * @param {string} goodType
   * @returns {number}
   * @throws {Error} If the good is unknown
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
    // The tech level that makes the good dearest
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
   * lower it, in whole credits: above getGalaxyMaxNormalPrice.
   *
   * @param {string} goodType
   * @returns {number}
   * @throws {Error} If the good is unknown
   */
  static getEventPrice(goodType) {
    const maxNormal = TradingSystem.getGalaxyMaxNormalPrice(goodType);
    return ceilCredits(maxNormal * ECONOMY_CONFIG.EVENT_PREMIUM);
  }

  /**
   * Doesn't refuse a zero, negative, or fractional quantity.
   *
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
   * Doesn't refuse mission cargo, or a zero, negative, or fractional quantity.
   *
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
   * Returns a new hold with the purchase added. It joins a stack of the same
   * good, price, and buy system, which keeps its first buy date; otherwise it
   * is a new stack. The system must match so goods bought here never join a
   * stack imported from elsewhere, which would earn them a trade NPC's import
   * bonus.
   *
   * @param {import('@game/state/game-state').CargoStack[]} cargo
   * @param {import('@game/state/game-state').GoodId} goodType
   * @param {number} quantity
   * @param {number} price - Per unit
   * @param {number} systemId - Where it was bought
   * @param {number} day - When it was bought
   * @returns {import('@game/state/game-state').CargoStack[]}
   */
  static recordCargoPurchase(cargo, goodType, quantity, price, systemId, day) {
    const existingStackIndex = cargo.findIndex(
      (stack) =>
        stack.good === goodType &&
        stack.buyPrice === price &&
        stack.buySystem === systemId
    );
    const existing = cargo[existingStackIndex];

    if (existing) {
      const updatedCargo = [...cargo];
      updatedCargo[existingStackIndex] = {
        ...existing,
        qty: existing.qty + quantity,
      };
      return updatedCargo;
    }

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
   * Returns a new hold without `quantity` units of the stack, which goes
   * entirely if it holds no more than that. The stack is new too: holds in
   * state have been announced, and subscribers keep them.
   *
   * @param {import('@game/state/game-state').CargoStack[]} cargo
   * @param {number} stackIndex
   * @param {number} quantity
   * @returns {import('@game/state/game-state').CargoStack[]}
   * @throws {Error} If there is no such stack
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
