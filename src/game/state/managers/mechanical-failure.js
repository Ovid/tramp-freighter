/**
 * @fileoverview Decides when a worn ship breaks down, and resolves the repair.
 */

import { FAILURE_CONFIG } from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import {
  callForHelpCosts,
  emergencyRestartCosts,
  hullBreachCosts,
  juryRigCosts,
  lifeSupportEmergencyCosts,
} from '@game/utils/encounter-costs.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { getLuckyNegateChance } from '@game/utils/ship-effects.js';
import { outcomeDescription } from '@i18n/keyed-text.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} MechanicalFailureCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').ShipCondition} getShipCondition
 *   Returns: { hull: number, engine: number, lifeSupport: number }
 * @property {function(): number} getCredits
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 * @property {function(): number} getKarma
 */

/**
 * @typedef {Object} MechanicalFailure
 * @property {'hull_breach'|'engine_failure'|'life_support'} type
 * @property {number} severity - The failing system's condition
 * @property {boolean} [luckyNegated] - The ship's luck undid it
 */

/**
 * What can break down on a jump, in the order it is checked: the first to fail
 * is the jump's only breakdown.
 *
 * @type {ReadonlyArray<{type: MechanicalFailure['type'], system: 'hull'|'engine'|'lifeSupport', odds: {CONDITION_THRESHOLD: number, CHANCE: number}}>}
 */
const FAILURES = [
  {
    type: 'hull_breach',
    system: 'hull',
    odds: FAILURE_CONFIG.HULL_BREACH,
  },
  {
    type: 'engine_failure',
    system: 'engine',
    odds: FAILURE_CONFIG.ENGINE_FAILURE,
  },
  {
    type: 'life_support',
    system: 'lifeSupport',
    odds: FAILURE_CONFIG.LIFE_SUPPORT,
  },
];

const ENGINE_FAILURE_CHOICES = Object.freeze([
  'emergency_restart',
  'call_for_help',
  'jury_rig',
  'lucky',
]);

/** @extends {BaseManager<MechanicalFailureCapabilities>} */
export class MechanicalFailureManager extends BaseManager {
  /**
   * Returns today's breakdown in the current system, or null if none. A failure
   * the ship's luck undoes is still returned, marked luckyNegated, so the
   * player sees the near miss.
   *
   * @returns {MechanicalFailure|null}
   */
  checkMechanicalFailure() {
    const rng = new SeededRandom(
      buildEncounterSeed(
        this.capabilities.getDaysElapsed(),
        this.capabilities.getCurrentSystem(),
        'check_mechanical',
        this.capabilities.getGameSeed()
      )
    );
    const failure = this._rollFailure(rng);
    if (!failure) return null;

    // The next draw, not a second seed: two seeds whose types have the same
    // length give correlated rolls, which could keep luck from ever passing on a
    // day that failed. Drawn after the failure, so luck never shifts which failure
    // was rolled.
    const luck = rng.next();
    const chance = getLuckyNegateChance(
      this.capabilities.getShipQuirks(),
      this.capabilities.getShipUpgrades(),
      this.capabilities.getKarma()
    );
    return luck < chance ? { ...failure, luckyNegated: true } : failure;
  }

  /**
   * @param {SeededRandom} rng - Drawn from once for each system in danger, so
   *   one system's bad luck can't hide another's
   * @returns {MechanicalFailure|null}
   */
  _rollFailure(rng) {
    const ship = this.capabilities.getShipCondition();
    for (const { type, system, odds } of FAILURES) {
      const severity = ship[system];
      if (severity >= odds.CONDITION_THRESHOLD) continue;
      if (rng.next() < odds.CHANCE) return { type, severity };
    }
    return null;
  }

  /**
   * Returns whether the player can take `choice` for `failureType`, and why
   * not. Calling for help has a cost the player must be able to pay up front,
   * and 'lucky' needs a failure the ship's luck actually undid.
   *
   * @param {string} failureType
   * @param {string|null} choice
   * @param {boolean} [luckyNegated] - What the open failure says. Never rolled
   *   again: a save from an older version may hold a failure that today's odds
   *   would not give.
   * @returns {{valid: false, reason: string} | {valid: true, reason: null}}
   */
  validateMechanicalFailureChoice(failureType, choice, luckyNegated = false) {
    // The other failures ignore every choice but 'lucky', which is checked next
    if (
      failureType === 'engine_failure' &&
      (choice === null || !ENGINE_FAILURE_CHOICES.includes(choice))
    ) {
      return {
        valid: false,
        ...refusal('game.ship.failure.notAChoice', { choice: String(choice) }),
      };
    }
    if (choice === 'lucky' && !luckyNegated) {
      return { valid: false, ...refusal('game.ship.failure.luckDidNotUndo') };
    }
    if (
      failureType === 'engine_failure' &&
      choice === 'call_for_help' &&
      this.capabilities.getCredits() <
        FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST
    ) {
      return {
        valid: false,
        ...refusal('game.ship.failure.callForHelpCredits'),
      };
    }
    return { valid: true, reason: null };
  }

  /**
   * Returns the outcome of `choice`, or { refused: true, reason } with nothing
   * changed when validateMechanicalFailureChoice refuses it. Throws for an
   * unknown failure type.
   *
   * @param {string} failureType - 'hull_breach', 'engine_failure', or
   *   'life_support'
   * @param {string|null} choice - Read only for an engine failure, or when it
   *   is 'lucky'
   * @param {boolean} [luckyNegated] - Whether the ship's luck undid the open
   *   failure
   */
  resolveMechanicalFailure(failureType, choice, luckyNegated = false) {
    const validation = this.validateMechanicalFailureChoice(
      failureType,
      choice,
      luckyNegated
    );
    if (!validation.valid) {
      return /** @satisfies {import('@game/state/game-state').RefusedOutcome} */ ({
        refused: true,
        ...reasonOf(validation),
      });
    }
    if (choice === 'lucky') {
      return {
        success: true,
        costs: {},
        rewards: {},
        ...outcomeDescription('danger.failure.luckyDescription'),
      };
    }
    const seed = buildEncounterSeed(
      this.capabilities.getDaysElapsed(),
      this.capabilities.getCurrentSystem(),
      'resolve_mechanical',
      this.capabilities.getGameSeed()
    );
    const seededRng = new SeededRandom(seed).next();

    switch (failureType) {
      case 'hull_breach':
        return this.resolveHullBreach();
      case 'engine_failure':
        return this.resolveEngineFailure(choice, seededRng);
      case 'life_support':
        return this.resolveLifeSupportEmergency();
      default:
        throw new Error(`Unknown failure type: ${failureType}`);
    }
  }

  resolveHullBreach() {
    return {
      success: false,
      costs: hullBreachCosts(),
      rewards: {},
      ...outcomeDescription('game.ship.failure.hullBreach'),
    };
  }

  /**
   * Throws for any choice but 'emergency_restart', 'call_for_help', or
   * 'jury_rig'; resolveMechanicalFailure has already handled 'lucky'.
   *
   * @param {string|null} choice
   * @param {number} rng - From 0 to 1
   */
  resolveEngineFailure(choice, rng) {
    switch (choice) {
      case 'emergency_restart':
        return this.resolveEmergencyRestart(rng);
      case 'call_for_help':
        return this.resolveCallForHelp();
      case 'jury_rig':
        return this.resolveJuryRig(rng);
      default:
        throw new Error(`Unknown engine failure repair choice: ${choice}`);
    }
  }

  /** @param {number} rng - From 0 to 1 */
  resolveEmergencyRestart(rng) {
    const success =
      rng < FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.CHANCE;

    if (success) {
      return {
        success: true,
        costs: emergencyRestartCosts(),
        rewards: {},
        ...outcomeDescription('game.ship.failure.restartSuccess'),
      };
    } else {
      return {
        success: false,
        costs: emergencyRestartCosts(),
        rewards: {},
        ...outcomeDescription('game.ship.failure.restartFailed'),
      };
    }
  }

  resolveCallForHelp() {
    return {
      success: true,
      costs: callForHelpCosts(),
      rewards: { engineMinimum: SHIP_CONFIG.CONDITION_BOUNDS.MAX },
      ...outcomeDescription('game.ship.failure.callForHelp'),
    };
  }

  /** @param {number} rng - From 0 to 1 */
  resolveJuryRig(rng) {
    const success = rng < FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE;

    if (success) {
      return {
        success: true,
        costs: juryRigCosts(),
        rewards: {},
        ...outcomeDescription('game.ship.failure.juryRigSuccess'),
      };
    } else {
      return {
        success: false,
        costs: juryRigCosts(),
        rewards: {},
        ...outcomeDescription('game.ship.failure.juryRigFailed'),
      };
    }
  }

  resolveLifeSupportEmergency() {
    return {
      success: false,
      costs: lifeSupportEmergencyCosts(),
      rewards: {},
      ...outcomeDescription('game.ship.failure.lifeSupport'),
    };
  }
}
