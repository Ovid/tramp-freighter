/**
 * @fileoverview The information broker's prices, reports, and rumors, as
 * calculations over state it is given. InfoBrokerManager charges the player
 * and stores what they learn.
 */

import { refusal } from '@game/utils/refusal.js';
import { t } from '@i18n/index.js';

import { COMMODITY_TYPES, INTELLIGENCE_CONFIG } from './constants/economy.js';
import { ENDGAME_CONFIG } from './constants/narrative.js';
import { EconomicEventsSystem } from './game-events.js';
import { TradingSystem } from './game-trading.js';
import { starName } from './utils/display-names.js';
import { SeededRandom, withGameSeed } from './utils/seeded-random.js';
import { isWormholeConnected } from './utils/wormhole-graph.js';

/**
 * InformationBroker - Handles market intelligence purchases and rumor generation
 *
 * Provides players with price data for systems they haven't visited recently,
 * creating a strategic layer around information gathering and trading decisions.
 */
export class InformationBroker {
  /**
   * Calculate intelligence cost for a system based on visit history
   *
   * @param {number} systemId - Target system ID
   * @param {import('@game/state/game-state').WorldState['priceKnowledge']} priceKnowledge - Player's price knowledge database
   * @param {number} discount - Discount fraction (0-1); the result is rounded up
   * @returns {number} Cost in credits
   */
  static getIntelligenceCost(systemId, priceKnowledge, discount = 0) {
    return Math.ceil(
      InformationBroker.getBaseIntelligenceCost(systemId, priceKnowledge) *
        (1 - discount)
    );
  }

  /**
   * Returns the undiscounted intelligence price, set by how stale the
   * player's prices for `systemId` are.
   *
   * @param {number} systemId - Target system ID
   * @param {import('@game/state/game-state').WorldState['priceKnowledge']} priceKnowledge - Player's price knowledge database
   * @returns {number} Cost in credits
   */
  static getBaseIntelligenceCost(systemId, priceKnowledge) {
    const knowledge = priceKnowledge[systemId];

    // Never visited or orbit-only (no price data)
    if (!knowledge || knowledge.source === INTELLIGENCE_CONFIG.SOURCES.ORBIT) {
      return INTELLIGENCE_CONFIG.PRICES.NEVER_VISITED;
    }

    // Recently visited (within threshold)
    if (knowledge.lastVisit <= INTELLIGENCE_CONFIG.RECENT_THRESHOLD) {
      return INTELLIGENCE_CONFIG.PRICES.RECENT_VISIT;
    }

    // Stale visit (beyond threshold)
    return INTELLIGENCE_CONFIG.PRICES.STALE_VISIT;
  }

  /**
   * Builds the price entry that a purchase of intelligence on `systemId`
   * records. Reads the state but changes nothing. The game checks and
   * charges for the purchase; this only works out the prices. Intelligence
   * data is sometimes unreliable - prices may be manipulated to show false
   * profit opportunities.
   *
   * @param {import('@game/state/game-state').GameState} gameState - Current game state (read only)
   * @param {number} systemId - Target system ID, which must be in `starData`
   * @param {import('@game/state/game-state').StarSystem[]} starData - Star system data
   * @param {string} gameSeed - state.meta.seed
   * @returns {{lastVisit: number, prices: Record<string, number>, source: string}}
   */
  static buildIntelligencePriceEntry(gameState, systemId, starData, gameSeed) {
    const system = starData.find((s) => s.id === systemId);
    if (!system) {
      throw new Error(`No star system with id ${systemId}`);
    }

    // Calculate current prices for the system
    const currentDay = gameState.player.daysElapsed;
    const activeEvents = gameState.world.activeEvents || [];
    /** @type {Record<string, number>} */
    const currentPrices = {};

    // Seeded by game, system and day, so a reload can't re-roll the noise
    const seed = withGameSeed(gameSeed, `intel_${systemId}_${currentDay}`);
    const rng = new SeededRandom(seed);
    const marketConditions = gameState.world.marketConditions || {};

    for (const goodType of COMMODITY_TYPES) {
      let price = TradingSystem.calculatePrice(
        goodType,
        system,
        currentDay,
        activeEvents,
        marketConditions
      );

      // Sometimes the intelligence is unreliable - prices are manipulated
      // to show false profit opportunities
      if (rng.next() < INTELLIGENCE_CONFIG.RELIABILITY.MANIPULATION_CHANCE) {
        const manipulationMultiplier =
          INTELLIGENCE_CONFIG.RELIABILITY.MIN_MANIPULATION_MULTIPLIER +
          rng.next() *
            (INTELLIGENCE_CONFIG.RELIABILITY.MAX_MANIPULATION_MULTIPLIER -
              INTELLIGENCE_CONFIG.RELIABILITY.MIN_MANIPULATION_MULTIPLIER);
        price = Math.round(price * manipulationMultiplier);
      }

      currentPrices[goodType] = price;
    }

    return {
      lastVisit: 0, // Intelligence is "current"
      prices: currentPrices,
      source: INTELLIGENCE_CONFIG.SOURCES.INTELLIGENCE_BROKER,
    };
  }

  /**
   * Clean up old intelligence data
   *
   * Removes market data older than INTELLIGENCE_MAX_AGE days to prevent
   * stale information from cluttering the player's knowledge base.
   *
   * lastVisit represents days since last visit and is incremented automatically
   * as time passes, so we just check if it exceeds the threshold.
   *
   * @param {import('@game/state/game-state').WorldState['priceKnowledge']} priceKnowledge - Player's price knowledge database
   * @returns {number} Number of systems cleaned up
   */
  static cleanupOldIntelligence(priceKnowledge) {
    let cleanedCount = 0;

    for (const [systemId, knowledge] of Object.entries(priceKnowledge)) {
      if (
        knowledge.lastVisit > INTELLIGENCE_CONFIG.MAX_AGE &&
        knowledge.source !== INTELLIGENCE_CONFIG.SOURCES.ORBIT
      ) {
        delete priceKnowledge[Number(systemId)];
        cleanedCount++;
      }
    }

    return cleanedCount;
  }

  /**
   * Generate a market rumor with hints about prices or events
   *
   * Uses seeded random based on current day for deterministic behavior.
   * This ensures rumors are consistent for the same game state, making
   * testing reliable while still providing variety across different days.
   *
   * @param {import('@game/state/game-state').GameState} gameState - Current game state
   * @param {import('@game/state/game-state').StarSystem[]} starData - Star system data
   * @param {import('@game/state/game-state').Wormhole[]} wormholeData
   * @param {number} purchaseCount - Number of rumors already purchased (for seed variation)
   * @param {string} gameSeed - state.meta.seed
   * @returns {import('@game/state/game-state').Rumor}
   */
  static generateRumor(
    gameState,
    starData,
    wormholeData,
    purchaseCount,
    gameSeed
  ) {
    const currentDay = gameState.player.daysElapsed;
    const activeEvents = gameState.world.activeEvents || [];

    // Use seeded random for deterministic rumor generation
    const seed = withGameSeed(gameSeed, `rumor_${currentDay}_${purchaseCount}`);
    const rng = new SeededRandom(seed);

    // Conditional Tanaka hint for mid-game players
    const visitedCount = gameState.world.visitedSystems?.length ?? 0;
    const tanakaFlag = gameState.world.narrativeEvents?.flags?.tanaka_met;
    if (
      !tanakaFlag &&
      visitedCount >= ENDGAME_CONFIG.BARNARDS_ENGINEER_RUMOR_SYSTEMS &&
      rng.next() < ENDGAME_CONFIG.INFO_BROKER_TANAKA_CHANCE
    ) {
      return {
        key: 'game.broker.rumor.tanaka',
        systemId: ENDGAME_CONFIG.TANAKA_SYSTEM,
      };
    }

    // If there are active events the player can reach, 50% chance to hint
    // about one (old saves may hold events on systems with no lanes). The
    // player can already see the market they are docked at, so it is no tip.
    const here = gameState.player.currentSystem;
    const hintEvents = activeEvents.filter(
      (e) =>
        e.systemId !== here &&
        isWormholeConnected(e.systemId, starData, wormholeData)
    );
    if (
      hintEvents.length > 0 &&
      rng.next() < INTELLIGENCE_CONFIG.MARKET_HINT_CHANCE
    ) {
      const marketDisruption = rng.pickRandom(hintEvents);
      const system = starData.find((s) => s.id === marketDisruption.systemId);

      if (system) {
        // The message picks the description by event type, with a generic
        // one for any other type
        return {
          key: 'game.broker.rumor.event',
          systemId: system.id,
          event: marketDisruption.type,
        };
      }
    }

    // Otherwise, hint about a good price somewhere
    const rumorCommodity = rng.pickRandom(COMMODITY_TYPES);
    const marketConditions = gameState.world.marketConditions || {};

    // Find a system with a good price for this commodity
    let bestSystem = null;
    let bestPrice = Infinity;

    for (const system of starData) {
      if (
        system.id === here ||
        !isWormholeConnected(system.id, starData, wormholeData)
      ) {
        continue;
      }
      const price = TradingSystem.calculatePrice(
        rumorCommodity,
        system,
        currentDay,
        activeEvents,
        marketConditions
      );
      if (price < bestPrice) {
        bestPrice = price;
        bestSystem = system;
      }
    }

    if (bestSystem) {
      // The message names the good itself: French needs its article
      return {
        key: 'game.broker.rumor.price',
        good: rumorCommodity,
        systemId: bestSystem.id,
      };
    }

    // Fallback generic rumor
    return { key: 'game.broker.rumor.generic' };
  }

  /**
   * Validate intelligence purchase
   *
   * @param {number} cost - Intelligence cost
   * @param {number} credits - Player credits
   * @returns {{ valid: boolean, reason: string|null }}
   */
  static validatePurchase(cost, credits) {
    if (credits < cost) {
      return {
        valid: false,
        ...refusal('game.broker.cannotAffordIntelligence'),
      };
    }

    return { valid: true, reason: null };
  }

  /**
   * Get all systems with their intelligence costs
   *
   * Used for displaying the information broker interface.
   * Only returns systems connected to the current system via wormholes.
   *
   * When Advanced Sensor Array upgrade is installed, includes active economic
   * events for connected systems.
   *
   * @param {import('@game/state/game-state').WorldState['priceKnowledge']} priceKnowledge - Player's price knowledge database
   * @param {import('@game/state/game-state').StarSystem[]} starData - Star system data
   * @param {number} currentSystemId - Current system ID
   * @param {import('@game/game-navigation.js').NavigationSystem} navigationSystem - For checking connections
   * @param {import('@game/state/game-state').EconomicEvent[]} activeEvents - Active economic events (optional)
   * @param {boolean} hasAdvancedSensors - Whether Advanced Sensor Array is installed (optional)
   * @returns {import('@game/state/game-state').IntelligenceListing[]}
   */
  static listAvailableIntelligence(
    priceKnowledge,
    starData,
    currentSystemId,
    navigationSystem,
    activeEvents = [],
    hasAdvancedSensors = false
  ) {
    // Get systems connected to current system
    const connectedSystemIds =
      navigationSystem.getConnectedSystems(currentSystemId);

    // Filter to only connected systems and map to intelligence data
    return starData
      .filter((system) => connectedSystemIds.includes(system.id))
      .map((system) => {
        const knowledge = priceKnowledge[system.id];
        const cost = InformationBroker.getIntelligenceCost(
          system.id,
          priceKnowledge
        );
        const lastVisit = knowledge ? knowledge.lastVisit : null;

        /** @type {import('@game/state/game-state').IntelligenceListing} */
        const result = {
          systemId: system.id,
          cost: cost,
          lastVisit: lastVisit,
          source: knowledge ? knowledge.source : null,
        };

        // Add event information if Advanced Sensor Array is installed
        if (hasAdvancedSensors && activeEvents.length > 0) {
          const systemEvent = activeEvents.find(
            (event) => event.systemId === system.id
          );
          if (
            systemEvent &&
            Object.hasOwn(EconomicEventsSystem.EVENT_TYPES, systemEvent.type)
          ) {
            result.event = {
              type: systemEvent.type,
              commodities: Object.keys(systemEvent.modifiers),
              modifiers: systemEvent.modifiers,
            };
          }
        }

        return result;
      });
  }
}

/**
 * A rumor's words in the active language
 * @param {import('@game/state/game-state').Rumor} rumor
 */
export function rumorText({ key, systemId, good, event }) {
  return t(key, {
    good,
    event,
    ...(systemId !== undefined && { system: starName(systemId) }),
  });
}
