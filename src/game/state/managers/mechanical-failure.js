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

/**
 * MechanicalFailureManager - Handles ship system failure checks and repairs
 *
 * Extracted from DangerManager. Checks for and resolves mechanical failures:
 * hull breach, engine failure, life support emergency.
 *
 * Feature: danger-system, Property 9: Mechanical Failure Thresholds
 * Feature: danger-system, Property 10: Engine Failure Repair Options
 * Validates: Requirements 6.1-6.11
 *
 * @extends {BaseManager<MechanicalFailureCapabilities>}
 */
export class MechanicalFailureManager extends BaseManager {
  /**
   * Check for mechanical failures based on ship condition. A failure the
   * ship's luck undoes is still returned, marked luckyNegated, so the player
   * sees the near miss.
   *
   * @returns {MechanicalFailure|null} The failure, or null if none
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
    // length give rolls a fixed offset apart, so luck would never pass on a
    // day that failed. The first draw is unchanged, so luck never shifts
    // which failure was rolled.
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
   * @returns {MechanicalFailure|null} The failure, or null if none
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
   * not. Calling for help has a cost the player must be able to pay up
   * front, and 'lucky' needs a failure the ship's luck actually undid.
   *
   * @param {string} failureType - Type of failure
   * @param {string|null} choice - Repair choice
   * @returns {{valid: false, reason: string} | {valid: true, reason: null}}
   */
  validateMechanicalFailureChoice(failureType, choice) {
    // The check is seeded by day and system, and nothing it reads moves
    // while the failure is open, so re-rolling it gives the failure the
    // panel was shown. Matching the type stops a caller passing 'lucky' for
    // a failure other than the one luck undid.
    // Only an engine failure reads the choice; the others resolve the same
    // whatever is passed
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
   * Resolve a mechanical failure with the chosen repair option
   *
   * @param {string} failureType - Type of failure ('hull_breach', 'engine_failure', 'life_support')
   * @param {string|null} choice - Repair choice (null for immediate
   *   consequences, 'lucky' for a failure checkMechanicalFailure marked
   *   luckyNegated)
   * @returns Failure resolution outcome with success, costs, and
   *   description; or { refused: true, reason } when the check refuses
   *   `choice`, with nothing changed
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

  /**
   * Resolve hull breach failure
   *
   * @returns Hull breach outcome
   */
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
   * Resolve engine failure with repair choice
   *
   * @param {string|null} choice - Repair choice ('emergency_restart', 'call_for_help', 'jury_rig')
   * @param {number} rng - Random number (0-1) for success determination
   * @returns Engine failure resolution outcome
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

  /**
   * Resolve emergency restart repair option
   *
   * @param {number} rng - Random number (0-1) for success determination
   * @returns Emergency restart outcome
   */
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

  /**
   * Resolve call for help repair option
   *
   * @returns Call for help outcome
   */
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

  /**
   * Resolve jury-rig repair option
   *
   * @param {number} rng - Random number (0-1) for success determination
   * @returns Jury-rig outcome
   */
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

  /**
   * Resolve life support emergency
   *
   * @returns Life support emergency outcome
   */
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
