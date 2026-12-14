import {
  COLE_DEBT_CONFIG,
  COMMODITY_TYPES,
  DEFAULT_PREFERENCES,
  INTELLIGENCE_CONFIG,
  KARMA_CONFIG,
  NEW_GAME_DEFAULTS,
  SHIP_CONFIG,
  SOL_SYSTEM_ID,
} from '@game/constants.js';
import { validateAllDialogueTrees } from '@game/data/dialogue-trees.js';
import { TradingSystem } from '@game/game-trading.js';
import { SAVE_FORMAT_VERSION } from '@game/save-format.js';
import {
  createDefaultDangerFlags,
  createDefaultDialogueState,
  createDefaultFactions,
  createDefaultMissionState,
  createDefaultNarrativeEvents,
  createDefaultStats,
} from '@game/state/state-validators.js';
import { now } from '@game/utils/clock.js';
import { SeededRandom } from '@game/utils/seeded-random.js';

/**
 * InitializationManager - Handles game initialization and setup
 *
 * Responsibilities:
 * - Initialize new game state with default values
 * - Set up initial player, ship, and world state
 * - Calculate initial prices and market conditions
 * - Emit initial state events for UI synchronization
 */
export class InitializationManager {
  /**
   * @param {import('@game/state/capabilities.js').InitializationCapabilities} capabilities
   */
  constructor(capabilities) {
    this.capabilities = capabilities;
    this.starData = capabilities.starData;
  }

  /**
   * Create complete initial game state
   *
   * Creates complete initial game state including:
   * - Player state (credits, debt, location, time)
   * - Ship state (name, quirks, upgrades, condition, cargo)
   * - World state (visited systems, price knowledge, events)
   * - NPC and dialogue state
   * - Game metadata
   *
   * @returns {import('@game/state/game-state').GameState} Complete initial game state
   */
  createInitialState(gameSeed = now().toString()) {
    // Validate dialogue trees and constants during game initialization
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

  /**
   * Initialize player state with default values
   *
   * @returns {import('@game/state/game-state').PlayerState}
   */
  initializePlayerState() {
    return {
      credits: NEW_GAME_DEFAULTS.STARTING_CREDITS,
      debt: NEW_GAME_DEFAULTS.STARTING_DEBT,
      currentSystem: SOL_SYSTEM_ID,
      daysElapsed: 0,
      pendingArrival: false,
      karma: KARMA_CONFIG.INITIAL,
      factions: createDefaultFactions(),
      finance: {
        heat: COLE_DEBT_CONFIG.STARTING_HEAT,
        lienRate: COLE_DEBT_CONFIG.STARTING_LIEN_RATE,
        interestRate: COLE_DEBT_CONFIG.INTEREST_RATE,
        lastInterestDay: 0,
        nextCheckpoint: COLE_DEBT_CONFIG.STARTING_CHECKPOINT_DAY,
        totalBorrowed: 0,
        totalRepaid: 0,
        lastCheckpointRepaid: 0,
        borrowedThisPeriod: false,
        lastBorrowDay: null,
        debtClearedBonusGiven: false,
      },
    };
  }

  /**
   * Initialize ship state with default values and random quirks
   *
   * @returns {import('@game/state/game-state').ShipState}
   */
  initializeShipState(gameSeed = now().toString()) {
    // Assign quirks using a seeded RNG so the same seed always produces the same ship
    const rng = new SeededRandom(`quirks-${gameSeed}`);
    const shipQuirks = this.capabilities.assignShipQuirks(() => rng.next());

    // Get Sol's grain price for initial cargo using dynamic pricing
    // Sol is in every star data set
    const solSystem =
      /** @type {import('@game/state/game-state').StarSystem} */ (
        this.starData.find((s) => s.id === SOL_SYSTEM_ID)
      );
    const currentDay = 0; // Game starts at day 0
    /** @type {import('@game/state/game-state').EconomicEvent[]} */
    const activeEvents = []; // No events at game start
    /** @type {import('@game/state/game-state').WorldState['marketConditions']} */
    const marketConditions = {}; // No market conditions at game start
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
          buySystemName: 'Sol',
          buyDate: 0,
        },
      ],
      hiddenCargo: [],
      hiddenCargoCapacity: 0,
    };
  }

  /**
   * Initialize world state with Sol system data
   *
   * @returns {import('@game/state/game-state').WorldState}
   */
  initializeWorldState() {
    // Calculate all Sol prices for price knowledge initialization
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
    };
  }

  /**
   * Initialize NPC state (empty at game start)
   *
   * @returns {Record<string, import('@game/state/game-state').NPCState>}
   */
  initializeNPCState() {
    return {};
  }

  /**
   * Initialize dialogue state (inactive at game start)
   *
   * @returns {import('@game/state/game-state').DialogueState}
   */
  initializeDialogueState() {
    return createDefaultDialogueState();
  }

  /**
   * Initialize mission state (empty at game start)
   *
   * @returns {import('@game/state/game-state').MissionState}
   */
  initializeMissionState() {
    return createDefaultMissionState();
  }

  /**
   * Initialize game metadata
   *
   * @param {string} gameSeed
   * @returns {import('@game/state/game-state').GameState['meta']}
   */
  initializeMetaState(gameSeed) {
    return {
      version: SAVE_FORMAT_VERSION,
      timestamp: now(),
      seed: gameSeed,
    };
  }
}
