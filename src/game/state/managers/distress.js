/** @fileoverview Generates and resolves distress calls from civilian ships. */

import { DISTRESS_CONFIG } from '@game/constants/danger.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { outcomeDescription } from '@i18n/keyed-text.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} DistressCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getFuel
 * @property {function(): number} getLifeSupport
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 */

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
 * @extends {BaseManager<DistressCapabilities>}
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
      return { valid: false, ...refusal('game.danger.notAChoice', { choice }) };
    }
    if (choice !== 'respond') {
      return { valid: true, reason: null };
    }
    if (!this.hasRespondFuel()) {
      return { valid: false, ...refusal('game.distress.noFuel') };
    }
    if (!this.hasRespondLifeSupport()) {
      return { valid: false, ...refusal('game.distress.noLifeSupport') };
    }
    return { valid: true, reason: null };
  }

  /** @returns {boolean} Whether there is fuel enough to respond */
  hasRespondFuel() {
    return this.capabilities.getFuel() >= DISTRESS_CONFIG.RESPOND.FUEL_COST;
  }

  /** @returns {boolean} Whether there is life support enough to respond */
  hasRespondLifeSupport() {
    return (
      this.capabilities.getLifeSupport() >=
      DISTRESS_CONFIG.RESPOND.LIFE_SUPPORT_COST
    );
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
        ...reasonOf(validation),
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
      ...outcomeDescription('game.distress.respond'),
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
      badgeKey: /** @type {const} */ ('danger.distress.ignoreType'),
      costs: {},
      rewards: {
        karma: DISTRESS_CONFIG.IGNORE.KARMA_PENALTY,
      },
      ...outcomeDescription('game.distress.ignore'),
    };
  }

  /**
   * Resolve loot distress call choice
   *
   * Costs: 1 day, -3 karma, -15 civilian reputation
   * Rewards: +5 outlaw reputation, cargo when the hold has room
   *
   * @returns {import('@game/state/game-state').ResolvedOutcome} Distress call outcome
   */
  resolveDistressLoot() {
    // Always offered: the looting's day passes before the parts are stowed
    // and can free space, so the salvage merge says what fit. The moral cost
    // stands either way.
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
        cargo: [
          {
            good: 'parts',
            qty: DISTRESS_CONFIG.LOOT.SALVAGE_PARTS_QTY,
            buyPrice: 0,
          },
        ],
      },
      ...outcomeDescription('game.distress.loot'),
    };
  }
}
