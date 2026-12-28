/** @fileoverview Builds a new game's starting state. */

import { KARMA_CONFIG } from '@game/constants/danger.js';
import {
  COMMODITY_TYPES,
  INTELLIGENCE_CONFIG,
} from '@game/constants/economy.js';
import {
  DEFAULT_PREFERENCES,
  NEW_GAME_DEFAULTS,
  SOL_SYSTEM_ID,
} from '@game/constants/game.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { validateAllDialogueTrees } from '@game/data/dialogue-trees.js';
import { TradingSystem } from '@game/game-trading.js';
import { SAVE_FORMAT_VERSION } from '@game/save-format.js';
import {
  createDefaultDangerFlags,
  createDefaultDialogueState,
  createDefaultFactions,
  createDefaultFinance,
  createDefaultMissionState,
  createDefaultNarrativeEvents,
  createDefaultStats,
} from '@game/state/state-defaults.js';
import { now } from '@game/utils/clock.js';
import { SeededRandom } from '@game/utils/seeded-random.js';

/**
 * @typedef {Object} InitializationCapabilities
 *
 * @property {(rng?: () => number) => string[]} assignShipQuirks
 *   Delegates to ShipManager
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

export class InitializationManager {
  /** @param {InitializationCapabilities} capabilities */
  constructor(capabilities) {
    this.capabilities = capabilities;
    this.starData = capabilities.starData;
  }

  /**
   * Returns a new game's state. Throws if a dialogue tree, or a constant the
   * trees need, is invalid.
   *
   * @returns {import('@game/state/game-state').GameState}
   */
  createInitialState(gameSeed = now().toString()) {
    validateAllDialogueTrees();

    const playerState = this.initializePlayerState();
    const shipState = this.initializeShipState(gameSeed);
    const worldState = this.initializeWorldState();
    const npcState = this.initializeNPCState();
    const dialogueState = this.initializeDialogueState();
    const missionState = this.initializeMissionState();
    const metaState = this.initializeMetaState(gameSeed);

    return {
      player: playerState,
      ship: shipState,
      world: worldState,
      npcs: npcState,
      dialogue: dialogueState,
      missions: missionState,
      stats: createDefaultStats(),
      quests: {},
      achievements: {},
      preferences: { ...DEFAULT_PREFERENCES },
      meta: metaState,
    };
  }

  /** @returns {import('@game/state/game-state').PlayerState} */
  initializePlayerState() {
    return {
      captainName: '',
      credits: NEW_GAME_DEFAULTS.STARTING_CREDITS,
      debt: NEW_GAME_DEFAULTS.STARTING_DEBT,
      currentSystem: SOL_SYSTEM_ID,
      daysElapsed: 0,
      pendingArrival: false,
      docked: false,
      karma: KARMA_CONFIG.INITIAL,
      factions: createDefaultFactions(),
      finance: createDefaultFinance(0),
    };
  }

  /** @returns {import('@game/state/game-state').ShipState} */
  initializeShipState(gameSeed = now().toString()) {
    // Seeded, so the same game seed always gives the same ship
    const rng = new SeededRandom(`quirks-${gameSeed}`);
    const shipQuirks = this.capabilities.assignShipQuirks(() => rng.next());

    // Sol is in every star data set
    const solSystem =
      /** @type {import('@game/state/game-state').StarSystem} */ (
        this.starData.find((s) => s.id === SOL_SYSTEM_ID)
      );
    const currentDay = 0;
    /** @type {import('@game/state/game-state').EconomicEvent[]} */
    const activeEvents = [];
    /** @type {import('@game/state/game-state').WorldState['marketConditions']} */
    const marketConditions = {};
    const solGrainPrice = TradingSystem.calculatePrice(
      'grain',
      solSystem,
      currentDay,
      activeEvents,
      marketConditions
    );

    return {
      name: NEW_GAME_DEFAULTS.STARTING_SHIP_NAME,
      quirks: shipQuirks,
      upgrades: [],
      fuel: SHIP_CONFIG.CONDITION_BOUNDS.MAX,
      hull: SHIP_CONFIG.CONDITION_BOUNDS.MAX,
      engine: SHIP_CONFIG.CONDITION_BOUNDS.MAX,
      lifeSupport: SHIP_CONFIG.CONDITION_BOUNDS.MAX,
      fuelCapacity: SHIP_CONFIG.FUEL_CAPACITY,
      cargoCapacity: NEW_GAME_DEFAULTS.STARTING_CARGO_CAPACITY,
      cargo: [
        {
          good: 'grain',
          qty: NEW_GAME_DEFAULTS.STARTING_GRAIN_QUANTITY,
          buyPrice: solGrainPrice,
          buySystem: SOL_SYSTEM_ID,
          buyDate: 0,
        },
      ],
      hiddenCargo: [],
      hiddenCargoCapacity: 0,
    };
  }

  /** @returns {import('@game/state/game-state').WorldState} */
  initializeWorldState() {
    // Never missing, as in initializeShipState
    const solSystem =
      /** @type {import('@game/state/game-state').StarSystem} */ (
        this.starData.find((s) => s.id === SOL_SYSTEM_ID)
      );
    const currentDay = 0;
    /** @type {import('@game/state/game-state').EconomicEvent[]} */
    const activeEvents = [];
    /** @type {import('@game/state/game-state').WorldState['marketConditions']} */
    const marketConditions = {};

    /** @type {Record<string, number>} */
    const solPrices = {};
    for (const goodType of COMMODITY_TYPES) {
      solPrices[goodType] = TradingSystem.calculatePrice(
        goodType,
        solSystem,
        currentDay,
        activeEvents,
        marketConditions
      );
    }

    return {
      visitedSystems: [SOL_SYSTEM_ID],
      priceKnowledge: {
        [SOL_SYSTEM_ID]: {
          lastVisit: 0,
          prices: solPrices,
          source: INTELLIGENCE_CONFIG.SOURCES.VISITED,
        },
      },
      activeEvents: [],
      marketConditions: {},
      currentSystemPrices: solPrices,
      dangerFlags: createDefaultDangerFlags(),
      narrativeEvents: createDefaultNarrativeEvents(),
      openEncounter: null,
      shipLoss: null,
    };
  }

  /** @returns {Record<string, import('@game/state/game-state').NPCState>} */
  initializeNPCState() {
    return {};
  }

  /** @returns {import('@game/state/game-state').DialogueState} */
  initializeDialogueState() {
    return createDefaultDialogueState();
  }

  /** @returns {import('@game/state/game-state').MissionState} */
  initializeMissionState() {
    return createDefaultMissionState();
  }

  /**
   * @param {string} gameSeed
   * @returns {import('@game/state/game-state').GameState['meta']}
   */
  initializeMetaState(gameSeed) {
    return {
      version: SAVE_FORMAT_VERSION,
      timestamp: now(),
      seed: gameSeed,
      mode: null,
    };
  }
}
