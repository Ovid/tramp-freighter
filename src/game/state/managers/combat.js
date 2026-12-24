/**
 * @fileoverview Resolves a fight with pirates and gives the odds the combat
 * panel shows. Talking to them is NegotiationManager's job.
 */

import {
  COMBAT_CONFIG,
  THREAT_ESCALATION_DEFAULT,
  THREAT_STRENGTH,
} from '@game/constants/danger.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { percentLossUnits } from '@game/utils/cargo-space.js';
import { quirkText, upgradeText } from '@game/utils/display-names.js';
import {
  calculateKarmaModifier,
  enginePenalty,
} from '@game/utils/encounter-odds.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import {
  getLuckyNegateChance,
  getShipEffect,
  getShipEffectSources,
} from '@game/utils/ship-effects.js';
import { t } from '@i18n/index.js';
import { outcomeDescription } from '@i18n/keyed-text.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} CombatCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 * @property {function(): number} getShipEngine
 * @property {function(): number} getKarma
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 */

/**
 * Events that change what getCombatOdds, getCombatHullDamage, and
 * validateCombatChoice read. A new read there needs its event here, or a shown
 * choice goes stale.
 */
export const COMBAT_DISPLAY_EVENTS = Object.freeze([
  EVENT_NAMES.KARMA_CHANGED,
  EVENT_NAMES.QUIRKS_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
  EVENT_NAMES.CARGO_CHANGED,
]);

/**
 * An OddsModifier's `value` is a change to the chance, and its `type` is 'bonus' or
 * 'penalty'. Small ones are left out, so a list need not add up to finalChance.
 * @typedef {{name: string, value: number, type: string}} OddsModifier
 * @typedef {{finalChance: number, modifiers: OddsModifier[]}} Odds
 * @typedef {import('@game/state/game-state').PirateEncounter} PirateEncounter
 * @typedef {import('@game/state/game-state').ResolvedOutcome} ResolvedOutcome
 * @typedef {ReturnType<CombatManager['_buildStateView']>} CombatStateView
 */

/** @extends {BaseManager<CombatCapabilities>} */
export class CombatManager extends BaseManager {
  /**
   * Returns whether the player can take `choice`, and why not. A dump that
   * jettisons nothing is refused, as a guaranteed escape that costs only fuel.
   * Any other choice is valid, even an unknown one.
   *
   * @param {string} choice
   * @returns {{valid: false, reason: string} | {valid: true, reason: null}}
   */
  validateCombatChoice(choice) {
    const { CARGO_LOSS_PERCENT } = COMBAT_CONFIG.DUMP_CARGO;
    const wouldJettison = this.capabilities
      .getShipCargo()
      .some((stack) => percentLossUnits(stack.qty, CARGO_LOSS_PERCENT) > 0);
    if (choice === 'dump_cargo' && !wouldJettison) {
      return { valid: false, ...refusal('game.combat.nothingToJettison') };
    }
    return { valid: true, reason: null };
  }

  /**
   * Returns the outcome of `choice`, or a refusal, with nothing changed, when
   * validateCombatChoice turns it down. Throws on an unknown choice. A resolved
   * choice counts as a pirate fight.
   *
   * @param {PirateEncounter} encounter
   * @param {string} choice - 'evasive', 'return_fire', 'dump_cargo', or
   *   'distress_call'
   * @param {import('@game/state/game-state').EncounterPhase} [phase] - Picks
   *   the choice's rolls
   * @returns {ResolvedOutcome | import('@game/state/game-state').RefusedOutcome}
   */
  resolveCombatChoice(encounter, choice, phase = 'combat') {
    const validation = this.validateCombatChoice(choice);
    if (!validation.valid) {
      return /** @satisfies {import('@game/state/game-state').RefusedOutcome} */ ({
        refused: true,
        ...reasonOf(validation),
      });
    }
    const stateView = this._buildStateView();

    // Day and system don't change within an encounter, so the phase, which is
    // saved, keeps a failed flee's roll from coming back for the next choice.
    // Each phase must roll at most once: a failed flee leaves 'initial', and
    // every other roll ends the encounter.
    const rolls = new SeededRandom(
      buildEncounterSeed(
        this.capabilities.getDaysElapsed(),
        this.capabilities.getCurrentSystem(),
        `combat_${phase}`,
        this.capabilities.getGameSeed()
      )
    );
    const rng = rolls.next();
    // The lucky_ship rescue runs only after `rng` failed, and its chance is never
    // higher than the odds that failed, so reusing that roll could never pass it
    const luckRoll = rolls.next();

    /** @type {ResolvedOutcome} */
    let result;
    switch (choice) {
      case 'evasive':
        result = this.resolveEvasiveManeuvers(
          encounter,
          stateView,
          rng,
          luckRoll
        );
        break;
      case 'return_fire':
        result = this.resolveReturnFire(encounter, stateView, rng, luckRoll);
        break;
      case 'dump_cargo':
        result = this.resolveDumpCargo();
        break;
      case 'distress_call':
        result = this.resolveDistressCall(encounter, stateView, rng, luckRoll);
        break;
      default:
        throw new Error(`Unknown combat choice: ${choice}`);
    }

    // OutcomeManager lowers passenger satisfaction for a marked outcome
    if ((result.costs?.hull ?? 0) > 0) result.combat = true;

    this.capabilities.incrementDangerFlag('piratesFought');
    return result;
  }

  /**
   * Returns the success chance of each rolled combat option, with the modifiers
   * that produced it. The resolvers roll against these same numbers, but the
   * lucky_ship quirk's rescue of a failed roll is a hidden draw, not included.
   *
   * @param {PirateEncounter} encounter
   * @returns {{evasive: Odds, returnFire: Odds, distressCall: Odds, dumpCargo: {fuelCost: number}}}
   */
  getCombatOdds(encounter) {
    const gameState = this._buildStateView();
    return {
      evasive: this.calculateEvasiveOdds(encounter, gameState),
      returnFire: this.calculateReturnFireOdds(encounter, gameState),
      distressCall: this.calculateDistressCallOdds(encounter, gameState),
      dumpCargo: { fuelCost: this.getDumpCargoFuelCost() },
    };
  }

  /** Returns the fuel Dump Cargo burns, after ship effects. */
  getDumpCargoFuelCost() {
    return (
      COMBAT_CONFIG.DUMP_CARGO.FUEL_COST +
      getShipEffect(
        'dumpCargoFuel',
        this.capabilities.getShipQuirks(),
        this.capabilities.getShipUpgrades()
      )
    );
  }

  /**
   * Returns the hull damage each combat outcome deals to this ship, after the
   * modifiers the resolvers apply.
   *
   * @returns {{evasive: {failure: number}, returnFire: {success: number, failure: number}, distressCall: {failure: number}}}
   */
  getCombatHullDamage() {
    const gameState = this._buildStateView();
    /** @param {number} base */
    const hull = (base) => this.applyHullDamageModifiers(base, gameState);
    const { EVASIVE, RETURN_FIRE, DISTRESS_CALL } = COMBAT_CONFIG;
    return {
      evasive: { failure: hull(EVASIVE.FAILURE_HULL_DAMAGE) },
      returnFire: {
        success: hull(RETURN_FIRE.SUCCESS_HULL_DAMAGE),
        failure: hull(RETURN_FIRE.FAILURE_HULL_DAMAGE),
      },
      distressCall: { failure: hull(DISTRESS_CALL.FAILURE_HULL_DAMAGE) },
    };
  }

  _buildStateView() {
    return {
      player: { karma: this.capabilities.getKarma() },
      ship: {
        quirks: this.capabilities.getShipQuirks(),
        upgrades: this.capabilities.getShipUpgrades(),
        engine: this.capabilities.getShipEngine(),
      },
    };
  }

  /**
   * @param {PirateEncounter} encounter
   * @param {CombatStateView} gameState
   * @returns {Odds}
   */
  calculateEvasiveOdds(encounter, gameState) {
    /** @type {OddsModifier[]} */
    const modifiers = [];
    const engine = gameState.ship.engine ?? SHIP_CONFIG.CONDITION_BOUNDS.MAX;
    const worn = enginePenalty(engine);
    if (worn) {
      modifiers.push(penalty(t('game.combat.modifier.poorEngine'), worn));
    }
    const { quirks, upgrades } = gameState.ship;
    modifiers.push(
      ...getShipEffectSources('evasiveChance', quirks, upgrades).map(
        sourceModifier
      )
    );
    return finishOdds(
      COMBAT_CONFIG.EVASIVE.BASE_CHANCE,
      modifiers,
      encounter,
      gameState
    );
  }

  /**
   * @param {PirateEncounter} encounter
   * @param {CombatStateView} gameState
   * @returns {Odds}
   */
  calculateReturnFireOdds(encounter, gameState) {
    return finishOdds(
      COMBAT_CONFIG.RETURN_FIRE.BASE_CHANCE,
      [],
      encounter,
      gameState
    );
  }

  /**
   * @param {PirateEncounter} encounter
   * @param {CombatStateView} gameState
   * @returns {Odds}
   */
  calculateDistressCallOdds(encounter, gameState) {
    const { quirks, upgrades } = gameState.ship;
    const modifiers = getShipEffectSources(
      'distressChance',
      quirks,
      upgrades
    ).map(sourceModifier);
    return finishOdds(
      COMBAT_CONFIG.DISTRESS_CALL.BASE_CHANCE,
      modifiers,
      encounter,
      gameState
    );
  }

  /**
   * Returns the outcome of evasive maneuvers. A lucky ship turns a failure into
   * the success result, with its own line.
   *
   * @param {PirateEncounter} encounter
   * @param {CombatStateView} gameState
   * @param {number} rng - 0 to 1
   * @param {number} [luckRoll] - 0 to 1, for the lucky_ship rescue
   * @returns {ResolvedOutcome}
   */
  resolveEvasiveManeuvers(encounter, gameState, rng, luckRoll = rng) {
    const { EVASIVE } = COMBAT_CONFIG;

    const success =
      rng < this.calculateEvasiveOdds(encounter, gameState).finalChance;

    if (success || this.checkLuckyShipNegate(gameState, luckRoll)) {
      return {
        success: true,
        costs: {
          fuel: EVASIVE.SUCCESS_FUEL_COST,
          engine: EVASIVE.SUCCESS_ENGINE_COST,
        },
        rewards: {},
        ...outcomeDescription(
          success ? 'game.combat.evasive.success' : 'game.combat.evasive.lucky'
        ),
      };
    } else {
      let hullDamage = EVASIVE.FAILURE_HULL_DAMAGE;
      hullDamage = this.applyHullDamageModifiers(hullDamage, gameState);

      return {
        success: false,
        costs: {
          hull: hullDamage,
        },
        rewards: {},
        ...outcomeDescription('game.combat.evasive.failure'),
      };
    }
  }

  /**
   * Returns the outcome of returning fire, with luck as for evasive maneuvers.
   * Winning still costs hull; losing takes the hold's cargo but not hidden
   * stacks.
   *
   * @param {PirateEncounter} encounter
   * @param {CombatStateView} gameState
   * @param {number} rng - 0 to 1
   * @param {number} [luckRoll] - 0 to 1, for the lucky_ship rescue
   * @returns {ResolvedOutcome}
   */
  resolveReturnFire(encounter, gameState, rng, luckRoll = rng) {
    const { RETURN_FIRE } = COMBAT_CONFIG;

    const success =
      rng < this.calculateReturnFireOdds(encounter, gameState).finalChance;

    if (success || this.checkLuckyShipNegate(gameState, luckRoll)) {
      return {
        success: true,
        costs: {
          hull: this.applyHullDamageModifiers(
            RETURN_FIRE.SUCCESS_HULL_DAMAGE,
            gameState
          ),
        },
        rewards: {
          factionRep: {
            outlaws: RETURN_FIRE.SUCCESS_OUTLAW_REP,
          },
        },
        ...outcomeDescription(
          success
            ? 'game.combat.returnFire.success'
            : 'game.combat.returnFire.lucky'
        ),
      };
    } else {
      let hullDamage = RETURN_FIRE.FAILURE_HULL_DAMAGE;
      hullDamage = this.applyHullDamageModifiers(hullDamage, gameState);

      return {
        success: false,
        costs: {
          hull: hullDamage,
          credits: RETURN_FIRE.FAILURE_CREDITS_LOSS,
          cargoLoss: true,
        },
        rewards: {},
        ...outcomeDescription('game.combat.returnFire.failure'),
      };
    }
  }

  /**
   * Returns the outcome of dumping cargo, which always succeeds.
   *
   * @returns {ResolvedOutcome}
   */
  resolveDumpCargo() {
    const { DUMP_CARGO } = COMBAT_CONFIG;

    return {
      success: true,
      costs: {
        cargoPercent: DUMP_CARGO.CARGO_LOSS_PERCENT,
        includeJobCargo: true,
        fuel: this.getDumpCargoFuelCost(),
      },
      rewards: {},
      ...outcomeDescription('game.combat.dumpCargo'),
    };
  }

  /**
   * Returns the outcome of calling for a patrol, with luck as for evasive
   * maneuvers.
   *
   * @param {PirateEncounter} encounter
   * @param {CombatStateView} gameState
   * @param {number} rng - 0 to 1
   * @param {number} [luckRoll] - 0 to 1, for the lucky_ship rescue
   * @returns {ResolvedOutcome}
   */
  resolveDistressCall(encounter, gameState, rng, luckRoll = rng) {
    const { DISTRESS_CALL } = COMBAT_CONFIG;

    const success =
      rng < this.calculateDistressCallOdds(encounter, gameState).finalChance;

    if (success || this.checkLuckyShipNegate(gameState, luckRoll)) {
      return {
        success: true,
        costs: {},
        rewards: {
          factionRep: {
            authorities: DISTRESS_CALL.SUCCESS_REP_GAIN,
          },
        },
        ...outcomeDescription(
          success
            ? 'game.combat.distressCall.success'
            : 'game.combat.distressCall.lucky'
        ),
      };
    } else {
      let hullDamage = DISTRESS_CALL.FAILURE_HULL_DAMAGE;
      hullDamage = this.applyHullDamageModifiers(hullDamage, gameState);

      return {
        success: false,
        costs: {
          hull: hullDamage,
        },
        rewards: {},
        ...outcomeDescription('game.combat.distressCall.failure'),
      };
    }
  }

  /**
   * Returns whether the ship's luck negates a bad outcome. The chance comes from
   * the ship effect catalogue's luckyNegate, shifted by karma.
   *
   * @param {CombatStateView} gameState
   * @param {number} rng - 0 to 1
   * @returns {boolean}
   */
  checkLuckyShipNegate(gameState, rng) {
    const { quirks, upgrades } = gameState.ship;
    return rng < getLuckyNegateChance(quirks, upgrades, gameState.player.karma);
  }

  /**
   * Returns the hull damage after every installed quirk's and upgrade's
   * combatHullDamage multiplier, rounded and never less than 1.
   *
   * @param {number} baseDamage
   * @param {CombatStateView} gameState
   * @returns {number}
   */
  applyHullDamageModifiers(baseDamage, gameState) {
    const { quirks, upgrades } = gameState.ship;
    const modified =
      baseDamage * getShipEffect('combatHullDamage', quirks, upgrades);
    return Math.max(1, Math.round(modified));
  }
}

/** @type {(name: string, value: number) => OddsModifier} */
const bonus = (name, value) => ({ name, value, type: 'bonus' });
/** @type {(name: string, value: number) => OddsModifier} */
const penalty = (name, value) => ({ name, value, type: 'penalty' });
/** @param {ReturnType<typeof getShipEffectSources>[number]} s */
const sourceModifier = (s) => {
  // Combat odds keys are all add keys, so their values are numbers
  const value = Number(s.value);
  return (value >= 0 ? bonus : penalty)(
    t('game.combat.modifier.source', {
      name: (s.kind === 'quirk' ? quirkText : upgradeText)(s.id).name,
      kind: s.kind,
    }),
    value
  );
};

/**
 * Returns the odds after the modifiers every combat option shares (karma, the
 * crew's threat tier), clamped to a probability.
 *
 * @param {number} baseChance
 * @param {OddsModifier[]} modifiers - Appended to in place
 * @param {PirateEncounter} encounter
 * @param {CombatStateView} gameState
 * @returns {Odds}
 */
function finishOdds(baseChance, modifiers, encounter, gameState) {
  const karma = gameState.player.karma;
  const karmaModifier = calculateKarmaModifier(karma);
  const tier = encounter?.threatLevel || THREAT_ESCALATION_DEFAULT;
  const crew = THREAT_STRENGTH[tier];
  const total =
    baseChance +
    modifiers.reduce((sum, m) => sum + m.value, 0) +
    karmaModifier -
    crew;

  if (Math.abs(karmaModifier) > COMBAT_CONFIG.MIN_DISPLAYED_MODIFIER) {
    modifiers.push(
      karma > 0
        ? bonus(t('game.combat.modifier.goodKarma'), karmaModifier)
        : penalty(t('game.combat.modifier.badKarma'), karmaModifier)
    );
  }
  if (crew) {
    const name = t('game.combat.modifier.crew', { tier });
    modifiers.push(crew < 0 ? bonus(name, -crew) : penalty(name, -crew));
  }
  return { finalChance: Math.max(0, Math.min(1, total)), modifiers };
}
