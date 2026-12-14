import { DISTRESS_CONFIG } from '@game/constants.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';

import { BaseManager } from './base-manager.js';

const DISTRESS_CHOICES = Object.freeze(['respond', 'ignore', 'loot']);

/**
 * DistressManager - Handles civilian distress call encounters
 *
 * Extracted from DangerManager. Checks for and resolves distress call
 * encounters: respond, ignore, loot.
 *
 * Feature: danger-system, Property 11: Distress Call Outcomes
 * Validates: Requirements 7.1-7.10, 8.6, 8.7
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').DistressCapabilities>}
 */
export class DistressManager extends BaseManager {
  /**
   * Check for distress call encounters during jump
   *
   * @returns {import('@game/state/game-state').DistressCall|null}
   *   The distress call, or null if no encounter
   */
  checkDistressCall() {
    const seed = buildEncounterSeed(
      this.capabilities.getDaysElapsed(),
      this.capabilities.getCurrentSystem(),
      'check_distress',
      this.capabilities.getGameSeed()
    );
    const seededRng = new SeededRandom(seed).next();

    return seededRng < DISTRESS_CONFIG.CHANCE ? this.buildDistressCall() : null;
  }

  /**
   * Today's distress call in the current system, without the roll, so a
   * call opened outside a jump (the dev panel) is the one a jump would bring.
   *
   * @returns {import('@game/state/game-state').DistressCall}
   */
  buildDistressCall() {
    return {
      id: `distress_${this.capabilities.getDaysElapsed()}_${this.capabilities.getCurrentSystem()}`,
      type: 'civilian_distress',
      description:
        'A civilian vessel is broadcasting a distress signal. Their engines have failed and they need assistance.',
      options: ['respond', 'ignore', 'loot'],
    };
  }

  /**
   * Returns whether the player can take `choice`, and why not. Only
   * responding has a cost: the fuel and life support the trip uses.
   *
   * @param {string} choice - Distress call choice ('respond', 'ignore', 'loot')
   * @returns {{valid: false, reason: string} | {valid: true, reason: null}}
   */
  validateDistressChoice(choice) {
    if (!DISTRESS_CHOICES.includes(choice)) {
      return { valid: false, reason: `"${choice}" is not a choice here` };
    }
    if (choice !== 'respond') {
      return { valid: true, reason: null };
    }
    if (this.capabilities.getFuel() < DISTRESS_CONFIG.RESPOND.FUEL_COST) {
      return { valid: false, reason: 'Not enough fuel to respond' };
    }
    if (
      this.capabilities.getLifeSupport() <
      DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST
    ) {
      return { valid: false, reason: 'Not enough life support to respond' };
    }
    return { valid: true, reason: null };
  }

  /**
   * Resolve a distress call encounter choice and return the outcome
   *
   * @param {import('@game/state/game-state').DistressCall} distressCall - The distress call encounter object
   * @param {string} choice - Distress call choice ('respond', 'ignore', 'loot')
   * @returns Distress call outcome with success, costs, rewards, and
   *   description; or { refused: true, reason } when the check refuses
   *   `choice`, with nothing changed
   */
  resolveDistressCallEncounter(distressCall, choice) {
    const validation = this.validateDistressChoice(choice);
    if (!validation.valid) {
      return /** @satisfies {import('@game/state/game-state').RefusedOutcome} */ ({
        refused: true,
        reason: validation.reason,
      });
    }
    let result;
    switch (choice) {
      case 'respond':
        result = this.resolveDistressRespond();
        this.capabilities.incrementDangerFlag('civiliansSaved');
        break;
      case 'ignore':
        result = this.resolveDistressIgnore();
        break;
      case 'loot':
        result = this.resolveDistressLoot();
        this.capabilities.incrementDangerFlag('civiliansLooted');
        break;
      default:
        throw new Error(`Unknown distress call choice: ${choice}`);
    }

    return result;
  }

  /**
   * Resolve respond distress call choice
   *
   * Costs: 2 days, 15 fuel, 5% life support
   * Rewards: ₡1,500, +10 civilian reputation, +1 karma
   *
   * @returns Distress call outcome
   */
  resolveDistressRespond() {
    return {
      success: true,
      costs: {
        days: DISTRESS_CONFIG.RESPOND.DAYS_COST,
        fuel: DISTRESS_CONFIG.RESPOND.FUEL_COST,
        lifeSupport: DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST,
      },
      rewards: {
        credits: DISTRESS_CONFIG.RESPOND.CREDITS_REWARD,
        factionRep: {
          civilians: DISTRESS_CONFIG.RESPOND.REP_REWARD,
        },
        karma: DISTRESS_CONFIG.RESPOND.KARMA_REWARD,
      },
      description:
        'You helped the distressed vessel repair their engines. They were grateful and offered payment for your assistance.',
    };
  }

  /**
   * Resolve ignore distress call choice
   *
   * Costs: -1 karma
   *
   * @returns Distress call outcome
   */
  resolveDistressIgnore() {
    return {
      success: false,
      // A valid choice, not a failed attempt; matches its label on the panel
      badge: 'Pragmatic',
      costs: {},
      rewards: {
        karma: DISTRESS_CONFIG.IGNORE.KARMA_PENALTY,
      },
      description:
        'You ignored the distress call and continued on your way. The decision weighs on your conscience.',
    };
  }

  /**
   * Resolve loot distress call choice
   *
   * Costs: 1 day, -3 karma, -15 civilian reputation
   * Rewards: +5 outlaw reputation, cargo when the hold has room
   *
   * @returns Distress call outcome
   */
  resolveDistressLoot() {
    // The boarding still happens with a full hold, so the moral cost stands
    const holdFull = this.capabilities.getCargoRemaining() <= 0;
    return {
      success: true,
      costs: {
        days: DISTRESS_CONFIG.LOOT.DAYS_COST,
      },
      rewards: {
        karma: DISTRESS_CONFIG.LOOT.KARMA_PENALTY,
        factionRep: {
          civilians: DISTRESS_CONFIG.LOOT.REP_PENALTY,
          outlaws: DISTRESS_CONFIG.LOOT.OUTLAW_REP_GAIN,
        },
        cargo: holdFull
          ? []
          : [
              {
                good: 'parts',
                qty: DISTRESS_CONFIG.LOOT.SALVAGE_PARTS_QTY,
                buyPrice: 0,
                buySystemName: 'Salvaged',
              },
            ],
      },
      description: holdFull
        ? 'You stripped the distressed vessel, but your hold was full and you left with nothing. The crew will remember your betrayal.'
        : 'You salvaged valuable parts from the distressed vessel. The crew will remember your betrayal.',
    };
  }
}
