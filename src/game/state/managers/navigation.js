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
import { firstFailedSystem, isCritical } from '@game/utils/taken-costs.js';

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
 *   Delegates to NPCFavorsManager: Father Okonkwo's medicine at Ross 154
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
 *   Runs the time checks at once, unless inside withTimeChecksHeld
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
 * @property {function(): boolean} isShipLost
 *   Whether a loss is waiting for the player to continue
 * @property {import('@game/state/managers/ship-loss.js').ShipLossManager['beginStep']} beginLossStep
 * @property {import('@game/state/managers/ship-loss.js').ShipLossManager['loseShip']} loseShip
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
 * Events that change what previewJump reads. A new read there needs its event
 * here, or a shown preview goes stale. Quirks and upgrades change fuel
 * consumption and wear.
 */
export const PREVIEW_JUMP_EVENTS = Object.freeze([
  EVENT_NAMES.LOCATION_CHANGED,
  EVENT_NAMES.FUEL_CHANGED,
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
  EVENT_NAMES.QUIRKS_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
  EVENT_NAMES.ENCOUNTER_CHANGED,
  EVENT_NAMES.SHIP_LOSS_CHANGED,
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

/** @extends {BaseManager<NavigationCapabilities>} */
export class NavigationManager extends BaseManager {
  /**
   * Returns whether the ship can jump to `targetSystemId`, and what the jump
   * would cost. The jump itself validates through this, so a preview shows
   * exactly what it will charge. The forecast is null without a route.
   *
   * @param {number} targetSystemId
   * @returns {{valid: boolean, reason: string|null, code: string|null,
   *   fuelCost: number, distance: number, jumpTime: number,
   *   forecast: import('@game/state/game-state').JumpForecast|null}}
   */
  previewJump(targetSystemId) {
    const ship = this.capabilities.getShip();
    const { currentSystem } = this.capabilities.getOwnState();
    const validation = this.capabilities.validateJump(
      currentSystem,
      targetSystemId,
      ship.fuel,
      ship.engine,
      this.capabilities.applyQuirkModifiers,
      ship.quirks || [],
      this.capabilities.calculateShipCapabilities().fuelConsumption
    );
    const preview = {
      ...validation,
      // validateJump gives a jump with no route no time
      forecast:
        validation.jumpTime > 0
          ? this.#forecastWear(validation.jumpTime)
          : null,
    };
    if (this.capabilities.isShipLost()) {
      return {
        ...preview,
        valid: false,
        ...refusal('game.nav.shipLost'),
        code: 'ship_lost',
      };
    }
    // An encounter met on a jump opens while the map is still on screen, so the
    // Jump button there has to be refused too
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

  /** @param {number} jumpTime - Days */
  #forecastWear(jumpTime) {
    const ship = this.capabilities.getShip();
    const worn = this.#wearAfter(jumpTime);
    /** @param {import('@game/state/game-state').ShipSystem} id */
    const forecast = (id) => {
      const now = Math.round(ship[id]);
      const after = Math.round(worn[id]);
      return {
        now,
        after,
        critical: isCritical(after),
      };
    };
    return {
      systems: {
        hull: forecast('hull'),
        engine: forecast('engine'),
        lifeSupport: forecast('lifeSupport'),
      },
      fatal: firstFailedSystem(worn),
    };
  }

  /**
   * The ship's condition after a jump of `jumpTime` days, for the jump and its
   * forecast alike.
   *
   * @param {number} jumpTime
   */
  #wearAfter(jumpTime) {
    const ship = this.capabilities.getShip();
    const { hullDegradation, lifeSupportDrain } =
      this.capabilities.calculateShipCapabilities();
    return NavigationSystem.applyJumpDegradation(
      ship,
      jumpTime,
      this.capabilities.applyQuirkModifiers,
      ship.quirks || [],
      hullDegradation,
      lifeSupportDrain
    );
  }

  /**
   * Returns whether the ship jumped. A jump's fuel, time, location, and wear
   * are committed before any animation, so progress survives an interrupted
   * one. Encounters are rolled here too; the UI buffers them until the
   * animation nears its end. A docked ship leaves the station first. Wear that
   * loses the ship ends the jump there: nothing meets it on arrival.
   *
   * @param {number} targetSystemId
   * @returns {{success: boolean, reason?: string|null, shipLost?: true}}
   */
  executeJump(targetSystemId) {
    const ship = this.capabilities.getShip();
    const validation = this.previewJump(targetSystemId);

    if (!validation.valid) {
      return { success: false, ...reasonOf(validation) };
    }

    if (this.isDocked()) this.undock();
    const step = this.capabilities.beginLossStep();

    const degraded = this.capabilities.withTimeChecksHeld(() => {
      this.capabilities.updateFuel(ship.fuel - validation.fuelCost);
      this.capabilities.updateTime(
        this.capabilities.getDaysElapsed() + validation.jumpTime
      );
      this.updateLocation(targetSystemId);
      this.capabilities.getOwnState().pendingArrival = true;

      const worn = this.#wearAfter(validation.jumpTime);
      this.capabilities.updateShipCondition(
        worn.hull,
        worn.engine,
        worn.lifeSupport
      );
      return worn;
    });
    const system = firstFailedSystem(degraded);
    if (system) {
      this.capabilities.loseShip({ system, cause: 'jump' }, step);
      return { success: true, shipLost: true };
    }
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
   * Puts the ship in a system and counts it as a completed jump. Prices are
   * fixed there until the ship leaves, so trading back and forth within one
   * system can't pay. Only a rescue fixes them again.
   *
   * @param {number} newSystemId
   * @throws {Error} If the system is not in the star data
   */
  updateLocation(newSystemId) {
    const system = this.capabilities.starData.find((s) => s.id === newSystemId);
    if (!system) {
      throw new Error(
        `Invalid system ID: ${newSystemId} not found in star data`
      );
    }

    this.capabilities.getOwnState().currentSystem = newSystemId;

    const { visitedSystems } = this.capabilities.getOwnState();
    if (!visitedSystems.includes(newSystemId)) {
      visitedSystems.push(newSystemId);
    }

    const priceKnowledge = this.capabilities.getPriceKnowledge();
    if (!priceKnowledge[newSystemId]) {
      this.capabilities.updatePriceKnowledge(
        newSystemId,
        null,
        0,
        INTELLIGENCE_CONFIG.SOURCES.ORBIT
      );
    }

    this.lockPrices();

    this.capabilities.updateStats('jumpsCompleted', 1);

    this.capabilities.emit(EVENT_NAMES.LOCATION_CHANGED, newSystemId);
    this.capabilities.emit(EVENT_NAMES.JUMP_COMPLETED, newSystemId);
    this.capabilities.checkAchievements();
    this.capabilities.markDirty();
  }

  /**
   * Fixes the current system's prices at today's. Never call it while the
   * player can hold goods bought here, or trading back and forth could pay.
   *
   * @throws {Error} If the current system is not in the star data
   */
  lockPrices() {
    const { currentSystem } = this.capabilities.getOwnState();
    const system = this.capabilities.starData.find(
      (s) => s.id === currentSystem
    );
    if (!system) {
      throw new Error(
        `Invalid game state: current system ID ${currentSystem} not found in star data`
      );
    }
    this.capabilities.setCurrentSystemPrices(
      TradingSystem.calculateSystemPrices(
        system,
        this.capabilities.getDaysElapsed(),
        this.capabilities.getActiveEvents(),
        this.capabilities.getMarketConditions()
      )
    );
  }

  /**
   * Docks at the current system's station and records its prices as current.
   * The first dock after a jump is an arrival, which runs the per-arrival
   * charges and perks; a redock is not. Refused while an encounter is open or a
   * ship loss is pending, or where there is no station.
   *
   * @returns {{success: boolean, reason?: string, arrival: Arrival|null}}
   *   arrival is null unless this dock is the first since a jump
   * @throws {Error} If the current system is not in the star data
   */
  dock() {
    if (this.capabilities.isShipLost()) {
      return {
        success: false,
        ...refusal('game.nav.shipLost'),
        arrival: null,
      };
    }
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

    this.capabilities.updatePriceKnowledge(
      currentSystemId,
      currentPrices,
      0,
      INTELLIGENCE_CONFIG.SOURCES.VISITED
    );

    this.#writeDocked(true);
    this.capabilities.markDirty();

    this.capabilities.emit(EVENT_NAMES.DOCKED, {
      systemId: currentSystemId,
    });
    // After DOCKED, so quest docking work is done before dock events fire
    this.capabilities.completeDock(currentSystemId);

    // After the dock check, so first_dock conditions see the system as not yet
    // docked at
    this.capabilities.markDocked(currentSystemId);

    return { success: true, arrival };
  }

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
   * Always succeeds, and emits UNDOCKED even if the ship was not docked.
   *
   * @returns {{ success: boolean }}
   */
  undock() {
    this.#writeDocked(false);
    const { currentSystem } = this.capabilities.getOwnState();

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
   * @returns {import('@game/state/game-state').StarSystem}
   * @throws {Error} If the current system is not in the star data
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
