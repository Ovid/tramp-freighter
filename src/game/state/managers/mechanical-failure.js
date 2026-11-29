import { FAILURE_CONFIG } from '@game/constants.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';

import { BaseManager } from './base-manager.js';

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
 * @extends {BaseManager<import('@game/state/capabilities.js').MechanicalFailureCapabilities>}
 */
export class MechanicalFailureManager extends BaseManager {
  /**
   * Check for mechanical failures based on ship condition
   *
   * @returns {Object|null} Failure object with type and severity, or null if no failure
   */
  checkMechanicalFailure() {
    const seed = buildEncounterSeed(
      this.capabilities.getDaysElapsed(),
      this.capabilities.getCurrentSystem(),
      'check_mechanical'
    );
    const seededRng = new SeededRandom(seed).next();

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
   * not. Only calling for help has a cost the player must be able to pay up
   * front.
   *
   * @param {string} failureType - Type of failure
   * @param {string|null} choice - Repair choice
   * @returns {{valid: boolean, reason: string|null}}
   */
  validateMechanicalFailureChoice(failureType, choice) {
    if (
      failureType === 'engine_failure' &&
      choice === 'call_for_help' &&
      this.capabilities.getCredits() <
        FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST
    ) {
      return { valid: false, reason: 'Not enough credits to call for help' };
    }
    return { valid: true, reason: null };
  }

  /**
   * Resolve a mechanical failure with the chosen repair option
   *
   * @param {string} failureType - Type of failure ('hull_breach', 'engine_failure', 'life_support')
   * @param {string|null} choice - Repair choice (null for immediate consequences)
   * @returns {Object} Failure resolution outcome with success, costs, and
   *   description; or { refused: true, reason } when the check refuses
   *   `choice`, with nothing changed
   */
  resolveMechanicalFailure(failureType, choice) {
    const validation = this.validateMechanicalFailureChoice(
      failureType,
      choice
    );
    if (!validation.valid) {
      return { refused: true, reason: validation.reason };
    }
    const seed = buildEncounterSeed(
      this.capabilities.getDaysElapsed(),
      this.capabilities.getCurrentSystem(),
      'resolve_mechanical'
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
   * @returns {Object} Hull breach outcome
   */
  resolveHullBreach() {
    return {
      success: false,
      costs: {
        hull: FAILURE_CONFIG.HULL_BREACH.HULL_DAMAGE,
        cargoLoss: true,
      },
      rewards: {},
      description:
        'Hull breach detected! Emergency bulkheads sealed, but some cargo was lost to space.',
    };
  }

  /**
   * Resolve engine failure with repair choice
   *
   * @param {string} choice - Repair choice ('emergency_restart', 'call_for_help', 'jury_rig')
   * @param {number} rng - Random number (0-1) for success determination
   * @returns {Object} Engine failure resolution outcome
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
   * @returns {Object} Emergency restart outcome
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
        description:
          'Emergency restart successful! Engine is running again, but condition has deteriorated.',
      };
    } else {
      return {
        success: false,
        costs: {
          engine: FAILURE_CONFIG.ENGINE_FAILURE.EMERGENCY_RESTART.ENGINE_COST,
        },
        rewards: {},
        description:
          'Emergency restart failed. Engine condition worsened and you remain stranded.',
      };
    }
  }

  /**
   * Resolve call for help repair option
   *
   * @returns {Object} Call for help outcome
   */
  resolveCallForHelp() {
    return {
      success: true,
      costs: {
        credits: FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.CREDITS_COST,
        days: FAILURE_CONFIG.ENGINE_FAILURE.CALL_FOR_HELP.DAYS_DELAY,
      },
      rewards: {},
      description:
        'Rescue tug arrived and repaired your engine. Service fee charged and time lost.',
    };
  }

  /**
   * Resolve jury-rig repair option
   *
   * @param {number} rng - Random number (0-1) for success determination
   * @returns {Object} Jury-rig outcome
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
        description:
          'Jury-rig repair successful! Makeshift fix got the engine running again.',
      };
    } else {
      return {
        success: false,
        costs: {
          engine: FAILURE_CONFIG.ENGINE_FAILURE.JURY_RIG.ENGINE_COST,
        },
        rewards: {},
        description:
          'Jury-rig repair failed. Engine condition worsened and you remain stranded.',
      };
    }
  }

  /**
   * Resolve life support emergency
   *
   * @returns {Object} Life support emergency outcome
   */
  resolveLifeSupportEmergency() {
    return {
      success: false,
      costs: {
        lifeSupport: FAILURE_CONFIG.LIFE_SUPPORT.EMERGENCY_COST,
      },
      rewards: {},
      description:
        'Life support emergency! Backup systems engaged, but overall condition has deteriorated.',
    };
  }
}
