/** @fileoverview Generates and resolves distress calls from civilian ships. */

import { DISTRESS_CONFIG } from '@game/constants/danger.js';
import { respondCosts } from '@game/utils/encounter-costs.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { systemLostTo } from '@game/utils/taken-costs.js';
import { outcomeDescription } from '@i18n/keyed-text.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} DistressCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getFuel
 * @property {() => import('@game/state/game-state').ShipCondition} getShipCondition
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 */

const DISTRESS_CHOICES = Object.freeze(['respond', 'ignore', 'loot']);

/** @extends {BaseManager<DistressCapabilities>} */
export class DistressManager extends BaseManager {
  /**
   * Returns the distress call a jump today brings, or null if the roll misses.
   *
   * @returns {import('@game/state/game-state').DistressCall|null}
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
   * Returns today's distress call in the current system, without the roll, so a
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
   * Returns whether the player can take `choice`, and why not. Only responding
   * has a cost to check: the fuel and life support the trip uses.
   *
   * @param {string} choice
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

  /** @returns {boolean} Whether the ship's life support would outlast the trip */
  hasRespondLifeSupport() {
    return (
      systemLostTo(respondCosts(), this.capabilities.getShipCondition()) ===
      null
    );
  }

  /**
   * Returns the outcome of `choice`, or { refused: true, reason } with nothing
   * changed when validateDistressChoice refuses it. Responding and looting are
   * counted in the danger flags.
   *
   * @param {import('@game/state/game-state').DistressCall} distressCall
   * @param {string} choice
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

  resolveDistressRespond() {
    return {
      success: true,
      costs: respondCosts(),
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

  /** @returns {import('@game/state/game-state').ResolvedOutcome} */
  resolveDistressLoot() {
    // Offered even with a full hold: the looting's day passes before the parts
    // are stowed and can free space, so the salvage merge says what fit. The
    // karma and standing costs stand either way.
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
