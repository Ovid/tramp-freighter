/**
 * @fileoverview Decides when a worn ship breaks down, and resolves the repair.
 */

import { FAILURE_CONFIG } from '@game/constants/danger.js';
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
    const failure = this._rollFailure(rng.next());
    if (!failure) return null;

    // A second draw, not a second seed: two seeds whose types have the same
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
   * @param {number} seededRng - The failure check's roll
   * @returns {MechanicalFailure|null}
   */
  _rollFailure(seededRng) {
    const ship = this.capabilities.getShipCondition();

    if (ship.hull < FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD) {
      if (seededRng < FAILURE_CONFIG.HULL_BREACH.CHANCE) {
        return {
          type: 'hull_breach',
          severity: ship.hull,
        };
      }
    }

    if (ship.engine < FAILURE_CONFIG.ENGINE_FAILURE.CONDITION_THRESHOLD) {
      if (seededRng < FAILURE_CONFIG.ENGINE_FAILURE.CHANCE) {
        return {
          type: 'engine_failure',
          severity: ship.engine,
        };
      }
    }

    if (ship.lifeSupport < FAILURE_CONFIG.LIFE_SUPPORT.CONDITION_THRESHOLD) {
      if (seededRng < FAILURE_CONFIG.LIFE_SUPPORT.CHANCE) {
        return {
          type: 'life_support',
          severity: ship.lifeSupport,
        };
      }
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
   * @returns {{valid: false, reason: string} | {valid: true, reason: null}}
   */
  validateMechanicalFailureChoice(failureType, choice) {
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
    if (choice === 'lucky') {
      // The check is seeded by day and system, and nothing it reads moves
      // while the failure is open, so re-rolling gives the failure shown.
      // Matching the type stops 'lucky' passing for any other failure.
      const rolled = this.checkMechanicalFailure();
      if (!rolled?.luckyNegated || rolled.type !== failureType) {
        return { valid: false, ...refusal('game.ship.failure.luckDidNotUndo') };
      }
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
   */
  resolveMechanicalFailure(failureType, choice) {
    const validation = this.validateMechanicalFailureChoice(
      failureType,
      choice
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
      costs: {
        hull: FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE,
        cargoLoss: true,
      },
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
        costs: {
          engine: FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST,
        },
        rewards: {},
        ...outcomeDescription('game.ship.failure.restartSuccess'),
      };
    } else {
      return {
        success: false,
        costs: {
          engine: FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST,
        },
        rewards: {},
        ...outcomeDescription('game.ship.failure.restartFailed'),
      };
    }
  }

  resolveCallForHelp() {
    return {
      success: true,
      costs: {
        credits: FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST,
        days: FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.DAYS_DELAY,
      },
      rewards: {},
      ...outcomeDescription('game.ship.failure.callForHelp'),
    };
  }

  /** @param {number} rng - From 0 to 1 */
  resolveJuryRig(rng) {
    const success = rng < FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.CHANCE;

    if (success) {
      return {
        success: true,
        costs: {
          engine: FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST,
        },
        rewards: {},
        ...outcomeDescription('game.ship.failure.juryRigSuccess'),
      };
    } else {
      return {
        success: false,
        costs: {
          engine: FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST,
        },
        rewards: {},
        ...outcomeDescription('game.ship.failure.juryRigFailed'),
      };
    }
  }

  resolveLifeSupportEmergency() {
    return {
      success: false,
      costs: {
        lifeSupport: FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST,
      },
      rewards: {},
      ...outcomeDescription('game.ship.failure.lifeSupport'),
    };
  }
}
