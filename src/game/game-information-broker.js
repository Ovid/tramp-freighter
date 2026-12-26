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
import { ceilCredits } from './utils/credits.js';
import { starName } from './utils/display-names.js';
import { SeededRandom, withGameSeed } from './utils/seeded-random.js';
import { isWormholeConnected } from './utils/wormhole-graph.js';

export class InformationBroker {
  /**
   * Returns the price of intelligence on `systemId`, in credits.
   *
   * @param {number} systemId
   * @param {import('@game/state/game-state').WorldState['priceKnowledge']} priceKnowledge
   * @param {number} discount - Fraction off, 0 to 1
   * @returns {number}
   */
  static getIntelligenceCost(systemId, priceKnowledge, discount = 0) {
    return ceilCredits(
      InformationBroker.getBaseIntelligenceCost(systemId, priceKnowledge) *
        (1 - discount)
    );
  }

  /**
   * Returns the undiscounted intelligence price, set by how long ago the
   * player's entry for `systemId` was last set. A system with no entry, or only
   * orbited, costs the most.
   *
   * @param {number} systemId
   * @param {import('@game/state/game-state').WorldState['priceKnowledge']} priceKnowledge
   * @returns {number}
   */
  static getBaseIntelligenceCost(systemId, priceKnowledge) {
    const knowledge = priceKnowledge[systemId];

    // A system only orbited has an entry, but no prices
    if (!knowledge || knowledge.source === INTELLIGENCE_CONFIG.SOURCES.ORBIT) {
      return INTELLIGENCE_CONFIG.PRICES.NEVER_VISITED;
    }

    if (knowledge.lastVisit <= INTELLIGENCE_CONFIG.RECENT_THRESHOLD) {
      return INTELLIGENCE_CONFIG.PRICES.RECENT_VISIT;
    }

    return INTELLIGENCE_CONFIG.PRICES.STALE_VISIT;
  }

  /**
   * Returns the price entry that a purchase of intelligence on `systemId`
   * records. Some prices are too low, because the broker's data is sometimes
   * unreliable. Changes no state, and leaves checking and charging for the
   * purchase to the caller.
   *
   * @param {import('@game/state/game-state').GameState} gameState
   * @param {number} systemId
   * @param {import('@game/state/game-state').StarSystem[]} starData
   * @param {string} gameSeed - state.meta.seed
   * @returns {{lastVisit: number, prices: Record<string, number>, source: string}}
   * @throws {Error} If `systemId` is not in `starData`
   */
  static buildIntelligencePriceEntry(gameState, systemId, starData, gameSeed) {
    const system = starData.find((s) => s.id === systemId);
    if (!system) {
      throw new Error(`No star system with id ${systemId}`);
    }

    const currentDay = gameState.player.daysElapsed;
    const activeEvents = gameState.world.activeEvents || [];
    /** @type {Record<string, number>} */
    const currentPrices = {};

    // Seeded by game, system, and day, so a reload can't re-roll the noise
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
      lastVisit: 0, // Days ago: the prices are today's
      prices: currentPrices,
      source: INTELLIGENCE_CONFIG.SOURCES.INTELLIGENCE_BROKER,
    };
  }

  /**
   * Returns how many systems it dropped from `priceKnowledge`, which it changes
   * in place: those last updated more than MAX_AGE days ago, except any the
   * player only orbited.
   *
   * @param {import('@game/state/game-state').WorldState['priceKnowledge']} priceKnowledge
   * @returns {number}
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
   * Returns a rumor: sometimes a hint about Tanaka, otherwise an active event
   * or a low price. It is seeded by game, day, and purchase count, so a reload
   * can't re-roll it.
   *
   * @param {import('@game/state/game-state').GameState} gameState
   * @param {import('@game/state/game-state').StarSystem[]} starData
   * @param {import('@game/state/game-state').Wormhole[]} wormholeData
   * @param {number} purchaseCount - Rumors already bought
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

    const seed = withGameSeed(gameSeed, `rumor_${currentDay}_${purchaseCount}`);
    const rng = new SeededRandom(seed);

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

    // Old saves may hold events on systems no route reaches, and the player can
    // already see the market they are docked at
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

    const rumorCommodity = rng.pickRandom(COMMODITY_TYPES);
    const marketConditions = gameState.world.marketConditions || {};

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

    return { key: 'game.broker.rumor.generic' };
  }

  /**
   * @param {number} cost
   * @param {number} credits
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
   * Returns the systems one jump away, each with its undiscounted price. With
   * the Advanced Sensor Array, a listing also carries the system's active event.
   *
   * @param {import('@game/state/game-state').WorldState['priceKnowledge']} priceKnowledge
   * @param {import('@game/state/game-state').StarSystem[]} starData
   * @param {number} currentSystemId
   * @param {import('@game/game-navigation.js').NavigationSystem} navigationSystem
   * @param {import('@game/state/game-state').EconomicEvent[]} activeEvents
   * @param {boolean} hasAdvancedSensors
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
    const connectedSystemIds =
      navigationSystem.getConnectedSystems(currentSystemId);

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
 * Returns the rumor's words in the active language.
 * @param {import('@game/state/game-state').Rumor} rumor
 */
export function rumorText({ key, systemId, good, event }) {
  return t(key, {
    good,
    event,
    ...(systemId !== undefined && { system: starName(systemId) }),
  });
}
