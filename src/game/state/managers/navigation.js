/**
 * @fileoverview Moves the ship: jump previews, jumps, docking, and undocking.
 */

import {
  DOCKING_CONFIG,
  INTELLIGENCE_CONFIG,
} from '@game/constants/economy.js';
import { PASSENGER_CONFIG } from '@game/constants/missions.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { TradingSystem } from '@game/game-trading.js';
import { ceilCredits } from '@game/utils/credits.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} NavigationCapabilities
 *
 * @property {() => {currentSystem: number, visitedSystems: number[], pendingArrival: boolean, docked: boolean}} getOwnState
 *   Returns: { currentSystem: state.player.currentSystem,
 *              visitedSystems: state.world.visitedSystems,
 *              pendingArrival: state.player.pendingArrival,
 *              docked: state.player.docked }
 *
 * @property {() => boolean} hasOpenEncounter
 *   Delegates to DangerManager
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 *   Delegates to DangerManager
 * @property {function(string): {discount: number, npcName: string|null}} getBestServiceDiscount
 *   Best discount from an NPC at the current system
 * @property {function(number): {paid: number, addedToDebt: number}} chargeStationFee
 *   Delegates to DebtManager; a shortfall goes to debt
 * @property {function(number): ({qty: number, line: string}|null)} giveArrivalGift
 *   Delegates to NPCManager: Father Okonkwo's medicine at Ross 154
 * @property {(prices: Record<string, number>) => void} setCurrentSystemPrices
 *   Delegates to TradingManager
 * @property {function(): number} getDaysElapsed
 * @property {() => import('@game/state/game-state').EconomicEvent[]} getActiveEvents
 * @property {() => import('@game/state/game-state').WorldState['marketConditions']} getMarketConditions
 * @property {(key: keyof import('@game/state/game-state').Stats, delta: number) => void} updateStats
 *   Delegates to StateManager
 * @property {function(number): void} markDocked
 *   Delegates to EventEngineManager
 * @property {() => Record<number, import('@game/state/game-state').PriceKnowledgeEntry>} getPriceKnowledge
 *   Returns: state.world.priceKnowledge
 * @property {(systemId: number, prices: Record<string, number>|null, lastVisit: number, source: string) => void} updatePriceKnowledge
 *   Delegates to TradingManager
 *
 * @property {() => import('@game/state/game-state').ShipState} getShip
 *   Returns: readOnlyView of state.ship (read-only-view.js)
 * @property {() => ReturnType<typeof import('@game/utils/ship-capabilities.js').computeShipCapabilities>} calculateShipCapabilities
 * @property {function(number, string, string[]): number} applyQuirkModifiers
 * @property {import('@game/game-navigation.js').NavigationSystem['validateJump']} validateJump
 *   Delegates to the game's NavigationSystem.validateJump
 * @property {function(number): void} updateFuel
 * @property {function(number): void} updateTime
 * @property {function(number, number, number): void} updateShipCondition
 * @property {<T>(work: () => T) => T} withTimeChecksHeld
 *   Runs `work` with time-triggered encounter checks skipped, so a jump's
 *   time is checked once, at the destination
 * @property {function(number): void} completeJump
 *   Call once location and wear are applied; runs the arrival checks
 * @property {function(number): void} completeDock
 *   Call once DOCKED has been emitted and before markDocked; runs the dock
 *   checks
 * @property {(event: import('@game/state/game-state').PassengerSatisfactionEvent) => void} updatePassengerSatisfaction
 *
 * @property {function(): void} checkAchievements
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {import('@game/state/game-state').StarSystem[]} starData
 */

/**
 * Events after which GameCoordinator.isJumping() may answer differently. Kept
 * here rather than beside that getter, so UI need not load the coordinator.
 */
export const JUMPING_EVENTS = Object.freeze([EVENT_NAMES.JUMPING_CHANGED]);

/**
 * Events that change what previewJump reads: location, fuel, ship condition,
 * quirks, upgrades (fuel consumption) and the open encounter. A new read
 * there needs its event here, or a shown preview goes stale.
 */
export const PREVIEW_JUMP_EVENTS = Object.freeze([
  EVENT_NAMES.LOCATION_CHANGED,
  EVENT_NAMES.FUEL_CHANGED,
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
  EVENT_NAMES.QUIRKS_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
  EVENT_NAMES.ENCOUNTER_CHANGED,
]);

/**
 * @param {import('@game/state/game-state').DangerZone} zone
 * @param {number} discount - 0..1
 * @returns {number} Whole credits, rounded up
 * @internal
 */
export function calculateDockingFee(zone, discount) {
  return ceilCredits(DOCKING_CONFIG.FEES[zone] * (1 - discount));
}

/** @typedef {ReturnType<NavigationManager['processArrival']>} Arrival */

/**
 * NavigationManager - Manages player location, docking, and system exploration
 *
 * Handles all navigation-related operations including:
 * - Location updates and system tracking
 * - Docking and undocking operations
 * - System visitation tracking
 * - Price snapshot management on arrival
 *
 * @extends {BaseManager<NavigationCapabilities>}
 */
export class NavigationManager extends BaseManager {
  /**
   * Validate a jump from the current system against live ship state. The
   * jump itself validates through this, so a preview shows exactly what
   * the jump will charge. Callers re-read it on PREVIEW_JUMP_EVENTS.
   *
   * @param {number} targetSystemId - Destination system ID
   * @returns {{valid: boolean, reason: string|null, code: string|null,
   *   fuelCost: number, distance: number, jumpTime: number}}
   */
  previewJump(targetSystemId) {
    const ship = this.capabilities.getShip();
    const { currentSystem } = this.capabilities.getOwnState();
    const preview = this.capabilities.validateJump(
      currentSystem,
      targetSystemId,
      ship.fuel,
      ship.engine,
      this.capabilities.applyQuirkModifiers,
      ship.quirks || [],
      this.capabilities.calculateShipCapabilities().fuelConsumption,
      { hull: ship.hull, engine: ship.engine, lifeSupport: ship.lifeSupport }
    );
    // Refused here, not only in executeJump, so the Jump button is disabled
    // before the view leaves the encounter
    if (preview.valid && this.capabilities.hasOpenEncounter()) {
      return {
        ...preview,
        valid: false,
        ...refusal('game.nav.encounterBeforeJump'),
        code: 'encounter_open',
      };
    }
    return preview;
  }

  /**
   * Validate and commit a jump: fuel, time, location and ship wear.
   *
   * State is committed before any animation so progress survives an
   * interrupted animation. Encounters are rolled here too; the UI buffers
   * them until the animation nears its end.
   *
   * @param {number} targetSystemId - Destination system ID
   * @returns {{success: boolean, reason?: string|null}}
   */
  executeJump(targetSystemId) {
    const ship = this.capabilities.getShip();
    const quirks = ship.quirks || [];
    const shipCapabilities = this.capabilities.calculateShipCapabilities();
    const applyQuirkModifiers = this.capabilities.applyQuirkModifiers;

    const validation = this.previewJump(targetSystemId);

    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    // A docked ship may jump; it leaves the station first
    if (this.isDocked()) this.undock();

    const degraded = this.capabilities.withTimeChecksHeld(() => {
      this.capabilities.updateFuel(ship.fuel - validation.fuelCost);
      this.capabilities.updateTime(
        this.capabilities.getDaysElapsed() + validation.jumpTime
      );
      this.updateLocation(targetSystemId);
      this.capabilities.getOwnState().pendingArrival = true;

      const worn = NavigationSystem.applyJumpDegradation(
        ship,
        validation.jumpTime,
        applyQuirkModifiers,
        quirks,
        shipCapabilities.hullDegradation,
        shipCapabilities.lifeSupportDrain
      );
      this.capabilities.updateShipCondition(
        worn.hull,
        worn.engine,
        worn.lifeSupport
      );
      return worn;
    });
    if (
      degraded.lifeSupport <
      PASSENGER_CONFIG.SATISFACTION_IMPACTS.LIFE_SUPPORT_THRESHOLD
    ) {
      this.capabilities.updatePassengerSatisfaction('low_life_support');
    }
    this.capabilities.completeJump(targetSystemId);

    return { success: true };
  }

  /**
   * Update player location to a new system
   *
   * Tracks exploration progress and snapshots prices at arrival to prevent
   * intra-system arbitrage. Prices are locked until player leaves the system.
   *
   * @param {number} newSystemId - ID of the destination system
   * @throws {Error} If system ID is not found in star data
   */
  updateLocation(newSystemId) {
    const system = this.capabilities.starData.find((s) => s.id === newSystemId);
    if (!system) {
      throw new Error(
        `Invalid system ID: ${newSystemId} not found in star data`
      );
    }

    this.capabilities.getOwnState().currentSystem = newSystemId;

    // Track exploration progress for future features (price discovery, missions)
    const { visitedSystems } = this.capabilities.getOwnState();
    if (!visitedSystems.includes(newSystemId)) {
      visitedSystems.push(newSystemId);
    }

    // Create orbit-only priceKnowledge entry if none exists
    const priceKnowledge = this.capabilities.getPriceKnowledge();
    if (!priceKnowledge[newSystemId]) {
      this.capabilities.updatePriceKnowledge(
        newSystemId,
        null,
        0,
        INTELLIGENCE_CONFIG.SOURCES.ORBIT
      );
    }

    // Snapshot prices at arrival to prevent intra-system arbitrage
    // Prices are locked until player leaves the system

    const currentDay = this.capabilities.getDaysElapsed();
    const activeEvents = this.capabilities.getActiveEvents();
    const marketConditions = this.capabilities.getMarketConditions();

    const snapshotPrices = TradingSystem.calculateSystemPrices(
      system,
      currentDay,
      activeEvents,
      marketConditions
    );

    // Store price snapshot for this system
    this.capabilities.setCurrentSystemPrices(snapshotPrices);

    this.capabilities.updateStats('jumpsCompleted', 1);

    this.capabilities.emit(EVENT_NAMES.LOCATION_CHANGED, newSystemId);
    this.capabilities.emit(EVENT_NAMES.JUMP_COMPLETED, newSystemId);
    this.capabilities.checkAchievements();
    this.capabilities.markDirty();
  }

  /**
   * Dock at current system's station to access trading and refueling
   *
   * Updates price knowledge on dock:
   * - First visit: Records current prices with lastVisit = daysElapsed
   * - Subsequent visits: Updates prices and resets lastVisit to 0
   *
   * The first dock after a jump is an arrival, which runs the per-arrival
   * charges and perks; a redock is not.
   *
   * @returns {{success: boolean, reason?: string, arrival: Arrival|null}}
   *   arrival is null unless this dock is the first since a jump
   * @throws {Error} If called before game initialization or system not found
   */
  dock() {
    // The station view hides the encounter panel, leaving nothing on screen
    // to finish the encounter that blocks every jump
    if (this.capabilities.hasOpenEncounter()) {
      return {
        success: false,
        ...refusal('game.nav.encounterBeforeDock'),
        arrival: null,
      };
    }
    const { currentSystem: currentSystemId } = this.capabilities.getOwnState();
    const currentSystem = this.capabilities.starData.find(
      (s) => s.id === currentSystemId
    );

    if (!currentSystem) {
      throw new Error(
        `Invalid game state: current system ID ${currentSystemId} not found in star data`
      );
    }
    if (!(currentSystem.st > 0)) {
      return {
        success: false,
        ...refusal('game.nav.noStation'),
        arrival: null,
      };
    }

    const arrival = this.capabilities.getOwnState().pendingArrival
      ? this.processArrival()
      : null;

    // Calculate current prices for all commodities using dynamic pricing
    const currentDay = this.capabilities.getDaysElapsed();
    const activeEvents = this.capabilities.getActiveEvents();
    if (!activeEvents) {
      throw new Error('Invalid state: activeEvents missing from world state');
    }
    const marketConditions = this.capabilities.getMarketConditions();
    if (!marketConditions) {
      throw new Error(
        'Invalid state: marketConditions missing from world state'
      );
    }
    const currentPrices = TradingSystem.calculateSystemPrices(
      currentSystem,
      currentDay,
      activeEvents,
      marketConditions
    );

    // Update price knowledge (resets lastVisit to 0)
    this.capabilities.updatePriceKnowledge(
      currentSystemId,
      currentPrices,
      0,
      INTELLIGENCE_CONFIG.SOURCES.VISITED
    );

    this.#writeDocked(true);
    // Persist state transition - prevents loss if player closes browser while docked
    this.capabilities.markDirty();

    this.capabilities.emit(EVENT_NAMES.DOCKED, {
      systemId: currentSystemId,
    });
    // After DOCKED, so quest docking work is done before dock events fire
    this.capabilities.completeDock(currentSystemId);

    // Track docked systems for first_dock condition (after the dock check so
    // the event engine sees the system as not-yet-docked during it)
    this.capabilities.markDocked(currentSystemId);

    return { success: true, arrival };
  }

  // Fees and gifts happen once per jump, not once per click of Dock
  processArrival() {
    this.capabilities.getOwnState().pendingArrival = false;
    const { currentSystem } = this.capabilities.getOwnState();
    const { discount, npcName } =
      this.capabilities.getBestServiceDiscount('docking');
    const zone = this.capabilities.getDangerZone(currentSystem);
    const fee = calculateDockingFee(zone, discount);
    const { paid, addedToDebt } = this.capabilities.chargeStationFee(fee);
    // baseFee lets the notice tell a real saving from one rounding swallowed
    const baseFee = DOCKING_CONFIG.FEES[zone];
    const gift = this.capabilities.giveArrivalGift(currentSystem);
    return { fee, baseFee, discount, npcName, paid, addedToDebt, gift };
  }

  /**
   * Undock from current system's station to resume navigation
   *
   * @returns {{ success: boolean }}
   * @throws {Error} If called before game initialization
   */
  undock() {
    this.#writeDocked(false);
    const { currentSystem } = this.capabilities.getOwnState();

    // Persist state transition - prevents loss if player closes browser while undocked
    this.capabilities.markDirty();

    this.capabilities.emit(EVENT_NAMES.UNDOCKED, {
      systemId: currentSystem,
    });

    return { success: true };
  }

  /** @returns {boolean} */
  isDocked() {
    return this.capabilities.getOwnState().docked;
  }

  /**
   * Places the ship without docking or undocking, for the credits and a
   * Continue. No DOCKED event: that would run a dock's quest work again.
   *
   * @param {boolean} docked
   */
  setDocked(docked) {
    this.#writeDocked(docked);
    this.capabilities.markDirty();
  }

  /** @param {boolean} docked */
  #writeDocked(docked) {
    this.capabilities.getOwnState().docked = docked;
    this.capabilities.emit(EVENT_NAMES.DOCKED_CHANGED, docked);
  }

  /**
   * Get current system data
   *
   * @returns {import('@game/state/game-state').StarSystem} Current system
   * @throws {Error} If called before game initialization or system not found
   */
  getCurrentSystem() {
    const { currentSystem: systemId } = this.capabilities.getOwnState();
    const system = this.capabilities.starData.find((s) => s.id === systemId);

    if (!system) {
      throw new Error(
        `Invalid game state: current system ID ${systemId} not found in star data`
      );
    }

    return system;
  }
}
