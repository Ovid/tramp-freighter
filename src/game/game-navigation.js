/**
 * @fileoverview Distances, jump costs, and wormhole connections.
 * NavigationManager moves the ship.
 */

import { refusal } from '@game/utils/refusal.js';
import { t, unitList } from '@i18n/index.js';

import { REPAIR_CONFIG, SHIP_CONFIG } from './constants/ship.js';
import {
  calculateBaseFuelCost,
  calculateBaseJumpTime,
  calculateDistanceBetween,
} from './utils/navigation-formulas.js';
import { getWormholeGraph } from './utils/wormhole-graph.js';

export class NavigationSystem {
  /**
   * @param {import('@game/state/game-state').StarSystem[]} starData
   * @param {import('@game/state/game-state').Wormhole[]} wormholeData
   */
  constructor(starData, wormholeData) {
    this.starData = starData;
    this.graph = getWormholeGraph(starData, wormholeData);
  }

  /**
   * @param {{x: number, y: number, z: number}} star1
   * @param {{x: number, y: number, z: number}} star2
   * @returns {number} Light years
   */
  calculateDistanceBetween(star1, star2) {
    return calculateDistanceBetween(star1, star2);
  }

  /**
   * @param {number} distance - Light years
   * @returns {number} Days, before engine wear
   */
  calculateJumpTime(distance) {
    return calculateBaseJumpTime(distance);
  }

  /**
   * @param {number} distance - Light years
   * @returns {number} Fuel units, unrounded, before engine wear, quirks, and
   *   upgrades
   */
  calculateFuelCost(distance) {
    return calculateBaseFuelCost(distance);
  }

  /**
   * Returns the fuel a jump costs this ship, rounded up to a whole unit. A worn
   * engine, quirks, and upgrades each multiply it.
   *
   * @param {number} distance - Light years
   * @param {number} engineCondition - Percent
   * @param {((baseValue: number, attribute: string, quirks: string[]) => number)|null} applyQuirkModifiers - Without it, `quirks` is ignored
   * @param {string[]} quirks - Quirk ids
   * @param {number} upgradeModifier - Multiplier from upgrades
   * @returns {number}
   */
  calculateFuelCostWithCondition(
    distance,
    engineCondition,
    applyQuirkModifiers = null,
    quirks = [],
    upgradeModifier = 1.0
  ) {
    let cost = this.calculateFuelCost(distance);

    if (engineCondition < SHIP_CONFIG.ENGINE_CONDITION_PENALTIES.THRESHOLD) {
      cost *= SHIP_CONFIG.ENGINE_CONDITION_PENALTIES.FUEL_PENALTY_MULTIPLIER;
    }

    if (applyQuirkModifiers && quirks.length > 0) {
      cost = applyQuirkModifiers(cost, 'fuelConsumption', quirks);
    }

    cost *= upgradeModifier;

    // Rounded once, after every multiplier, since rounding per step would
    // compound. No near-whole snap as in ceilCredits: no real jump times any
    // fuel multiplier lands within float error of a whole number.
    return Math.ceil(cost);
  }

  /**
   * Returns the days a jump takes this ship: a worn engine adds a fixed delay.
   *
   * @param {number} distance - Light years
   * @param {number} engineCondition - Percent
   * @returns {number}
   */
  calculateJumpTimeWithCondition(distance, engineCondition) {
    const baseTime = this.calculateJumpTime(distance);

    if (engineCondition < SHIP_CONFIG.ENGINE_CONDITION_PENALTIES.THRESHOLD) {
      return (
        baseTime + SHIP_CONFIG.ENGINE_CONDITION_PENALTIES.TIME_PENALTY_DAYS
      );
    }

    return baseTime;
  }

  /**
   * Returns the ship's condition after a jump; the ship passed in is not
   * changed. Hull and engine wear by the jump, and life support by the day.
   * Quirks and upgrades multiply the hull and life support wear, but never the
   * engine's.
   *
   * @param {import('@game/state/game-state').ShipCondition} ship
   * @param {number} jumpDays
   * @param {((baseValue: number, attribute: string, quirks: string[]) => number)|null} applyQuirkModifiers - Without it, `quirks` is ignored
   * @param {string[]} quirks - Quirk ids
   * @param {number} hullUpgradeModifier - Multiplier from upgrades
   * @param {number} lifeSupportUpgradeModifier - Multiplier from upgrades
   * @returns {{hull: number, engine: number, lifeSupport: number}}
   */
  static applyJumpDegradation(
    ship,
    jumpDays,
    applyQuirkModifiers = null,
    quirks = [],
    hullUpgradeModifier = 1.0,
    lifeSupportUpgradeModifier = 1.0
  ) {
    let hullDegradation = SHIP_CONFIG.DEGRADATION.HULL_PER_JUMP;
    const engineDegradation = SHIP_CONFIG.DEGRADATION.ENGINE_PER_JUMP;
    let lifeSupportDegradation =
      SHIP_CONFIG.DEGRADATION.LIFE_SUPPORT_PER_DAY * jumpDays;

    if (applyQuirkModifiers && quirks.length > 0) {
      hullDegradation = applyQuirkModifiers(
        hullDegradation,
        'hullDegradation',
        quirks
      );
      lifeSupportDegradation = applyQuirkModifiers(
        lifeSupportDegradation,
        'lifeSupportDrain',
        quirks
      );
    }

    hullDegradation *= hullUpgradeModifier;
    lifeSupportDegradation *= lifeSupportUpgradeModifier;

    const hull = Math.max(
      SHIP_CONFIG.CONDITION_BOUNDS.MIN,
      Math.min(SHIP_CONFIG.CONDITION_BOUNDS.MAX, ship.hull - hullDegradation)
    );

    const engine = Math.max(
      SHIP_CONFIG.CONDITION_BOUNDS.MIN,
      Math.min(
        SHIP_CONFIG.CONDITION_BOUNDS.MAX,
        ship.engine - engineDegradation
      )
    );

    const lifeSupport = Math.max(
      SHIP_CONFIG.CONDITION_BOUNDS.MIN,
      Math.min(
        SHIP_CONFIG.CONDITION_BOUNDS.MAX,
        ship.lifeSupport - lifeSupportDegradation
      )
    );

    return { hull, engine, lifeSupport };
  }

  /**
   * @param {number} systemId1
   * @param {number} systemId2
   * @returns {boolean} Whether one wormhole joins them
   */
  areSystemsConnected(systemId1, systemId2) {
    return this.graph.getConnectedSystems(systemId1).includes(systemId2);
  }

  /**
   * @param {number} systemId
   * @returns {number[]} The ids of the systems one jump away
   */
  getConnectedSystems(systemId) {
    return this.graph.getConnectedSystems(systemId);
  }

  /**
   * Returns whether the ship can make the jump, with its cost. The fuel cost,
   * distance, and time are all 0 when there is no lane or no such system. `code`
   * is 'no_connection', 'invalid_system', 'insufficient_fuel', or
   * 'critical_damage'.
   *
   * @param {number} currentSystemId
   * @param {number} targetSystemId
   * @param {number} currentFuel
   * @param {number} engineCondition - Percent
   * @param {((baseValue: number, attribute: string, quirks: string[]) => number)|null} applyQuirkModifiers - Without it, `quirks` is ignored
   * @param {string[]} quirks - Quirk ids
   * @param {number} upgradeModifier - Fuel multiplier from upgrades
   * @param {import('@game/state/game-state').ShipCondition|null} shipCondition - Without it, critical damage doesn't refuse the jump
   * @returns {{ valid: boolean, reason: string|null, code: string|null, fuelCost: number, distance: number, jumpTime: number }}
   */
  validateJump(
    currentSystemId,
    targetSystemId,
    currentFuel,
    engineCondition = SHIP_CONFIG.CONDITION_BOUNDS.MAX,
    applyQuirkModifiers = null,
    quirks = [],
    upgradeModifier = 1.0,
    shipCondition = null
  ) {
    if (!this.areSystemsConnected(currentSystemId, targetSystemId)) {
      return {
        valid: false,
        code: 'no_connection',
        ...refusal('game.nav.noConnection'),
        fuelCost: 0,
        distance: 0,
        jumpTime: 0,
      };
    }

    const currentStar = this.starData.find((s) => s.id === currentSystemId);
    const targetStar = this.starData.find((s) => s.id === targetSystemId);

    if (!currentStar || !targetStar) {
      return {
        valid: false,
        code: 'invalid_system',
        ...refusal('game.nav.invalidSystem'),
        fuelCost: 0,
        distance: 0,
        jumpTime: 0,
      };
    }

    const distance = this.calculateDistanceBetween(currentStar, targetStar);
    const fuelCost = this.calculateFuelCostWithCondition(
      distance,
      engineCondition,
      applyQuirkModifiers,
      quirks,
      upgradeModifier
    );
    const jumpTime = this.calculateJumpTimeWithCondition(
      distance,
      engineCondition
    );

    if (currentFuel < fuelCost) {
      return {
        valid: false,
        code: 'insufficient_fuel',
        ...refusal('game.nav.insufficientFuel'),
        fuelCost,
        distance,
        jumpTime,
      };
    }

    if (shipCondition) {
      /** @param {string} system @param {number} condition */
      const critical = (system, condition) =>
        t('game.nav.criticalSystem', { system, value: Math.round(condition) });
      const criticalSystems = [];
      if (shipCondition.hull <= REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD) {
        criticalSystems.push(critical('hull', shipCondition.hull));
      }
      if (shipCondition.engine <= REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD) {
        criticalSystems.push(critical('engine', shipCondition.engine));
      }
      if (
        shipCondition.lifeSupport <= REPAIR_CONFIG.CRITICAL_SYSTEM_THRESHOLD
      ) {
        criticalSystems.push(
          critical('lifeSupport', shipCondition.lifeSupport)
        );
      }

      if (criticalSystems.length > 0) {
        return {
          valid: false,
          code: 'critical_damage',
          ...refusal('game.nav.criticalDamage', {
            systems: unitList().format(criticalSystems),
          }),
          fuelCost,
          distance,
          jumpTime,
        };
      }
    }

    return {
      valid: true,
      code: null,
      reason: null,
      fuelCost,
      distance,
      jumpTime,
    };
  }

  /**
   * Returns the hops and total travel days along the wormhole route with the
   * fewest jumps, or null if there is none or both systems are the same. The
   * days are summed jump by jump, as a route can be far longer than the straight
   * line, and leave out engine wear.
   *
   * @param {number} fromSystemId
   * @param {number} toSystemId
   * @returns {{ hops: number, totalDays: number } | null}
   * @throws {Error} If the route passes a system not in the star data
   */
  getRouteIndicator(fromSystemId, toSystemId) {
    if (fromSystemId === toSystemId) return null;

    const route = this.graph.getShortestPath(fromSystemId, toSystemId);
    if (!route || route.hops === 0) return null;

    let totalDays = 0;
    for (let i = 0; i < route.path.length - 1; i++) {
      const from = this.starData.find((s) => s.id === route.path[i]);
      const to = this.starData.find((s) => s.id === route.path[i + 1]);
      // The route comes from the wormhole graph, so a missing star means
      // this system was built with different star data
      if (!from || !to) {
        throw new Error(
          `Route ${fromSystemId}->${toSystemId} passes a system not in starData`
        );
      }
      totalDays += this.calculateJumpTime(
        this.calculateDistanceBetween(from, to)
      );
    }

    return { hops: route.hops, totalDays };
  }
}
