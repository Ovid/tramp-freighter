/**
 * @fileoverview Resolves talking to pirates, and gives the odds the
 * negotiation panel shows.
 */

import {
  COMBAT_CONFIG,
  NEGOTIATION_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
} from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { passengerNameText } from '@game/mission-text.js';
import { hasTradeCargo } from '@game/utils/cargo-space.js';
import { calculateKarmaModifier } from '@game/utils/encounter-odds.js';
import { counterProposalCredits } from '@game/utils/pirate-rules.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { keyedCredits } from '@game/utils/string-utils.js';
import { t } from '@i18n/index.js';
import { outcomeDescription } from '@i18n/keyed-text.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} NegotiationCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {function(): number} getKarma
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {function(): number} getCredits
 * @property {() => import('@game/state/game-state').Mission[]} getActiveMissions
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 */

/**
 * Events that change what getNegotiationOdds reads. A new read there needs its
 * event here, or the shown odds go stale.
 */
export const NEGOTIATION_ODDS_EVENTS = Object.freeze([
  EVENT_NAMES.KARMA_CHANGED,
]);

/**
 * @typedef {import('@game/state/game-state').PirateEncounter} PirateEncounter
 * @typedef {import('@game/state/game-state').ResolvedOutcome} ResolvedOutcome
 * @typedef {{name: string, value: number, type: string}} OddsModifier
 * @typedef {{finalChance: number, modifiers: OddsModifier[]}} Odds
 *
 * What the resolvers read, built from capabilities rather than live state
 * @typedef {{
 *   player: {karma: number},
 *   ship: {cargo: import('@game/state/game-state').CargoStack[]},
 * }} NegotiationStateView
 */

/** @extends {BaseManager<NegotiationCapabilities>} */
export class NegotiationManager extends BaseManager {
  /**
   * Returns the success chances the negotiation resolvers roll against, with
   * the modifiers to list beside them.
   *
   * @returns {{counterProposal: Odds, medicineClaim: Odds}}
   */
  getNegotiationOdds() {
    const karma = this.capabilities.getKarma();
    const modifiers = karmaModifiers(karma);
    return {
      counterProposal: {
        finalChance: counterProposalChance(karma),
        modifiers,
      },
      medicineClaim: {
        finalChance: medicineClaimChance(karma),
        modifiers: [...modifiers],
      },
    };
  }

  /**
   * Returns the outcome of `choice`, for the caller to apply, and adds one to
   * the piratesNegotiated danger flag however it ends. Throws if `choice` is
   * not a negotiation choice.
   *
   * @param {PirateEncounter} encounter
   * @param {string} choice - 'counter_proposal', 'medicine_claim', or
   *   'accept_demand'
   * @returns {ResolvedOutcome}
   */
  resolveNegotiation(encounter, choice) {
    const seed = buildEncounterSeed(
      this.capabilities.getDaysElapsed(),
      this.capabilities.getCurrentSystem(),
      'negotiation',
      this.capabilities.getGameSeed()
    );
    const seededRng = new SeededRandom(seed);
    const rngValue = seededRng.next();

    /** @type {NegotiationStateView} */
    const stateView = {
      player: { karma: this.capabilities.getKarma() },
      ship: { cargo: this.capabilities.getShipCargo() },
    };

    /** @type {ResolvedOutcome} */
    let result;
    switch (choice) {
      case 'counter_proposal':
        result = this.resolveCounterProposal(encounter, stateView, rngValue);
        break;
      case 'medicine_claim':
        result = this.resolveMedicineClaim(encounter, stateView, rngValue);
        break;
      case 'accept_demand':
        result = this.resolveAcceptDemand(encounter);
        break;
      default:
        throw new Error(`Unknown negotiation choice: ${choice}`);
    }

    this.capabilities.incrementDangerFlag('piratesNegotiated');
    return result;
  }

  /**
   * Returns the outcome of haggling. Success costs a smaller share of the trade
   * cargo, or reduced credits when that share is not worth taking; a player who
   * can't pay those gets the kidnap or damage resolution. Failure escalates the
   * encounter.
   *
   * @param {PirateEncounter} encounter
   * @param {NegotiationStateView} gameState
   * @param {number} rng - From 0 to 1
   * @returns {ResolvedOutcome}
   */
  resolveCounterProposal(encounter, gameState, rng) {
    const { COUNTER_PROPOSAL } = NEGOTIATION_CONFIG;

    const success = rng < counterProposalChance(gameState.player.karma);

    if (success) {
      if (
        this.hasTradeCargoForPirates(COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT)
      ) {
        return {
          success: true,
          costs: {
            cargoPercent: COUNTER_PROPOSAL.SUCCESS_CARGO_PERCENT,
          },
          rewards: {},
          ...outcomeDescription('game.negotiation.counterCargo'),
        };
      }

      const reducedCredits = counterProposalCredits();
      if (this.capabilities.getCredits() < reducedCredits) {
        return this.resolveCannotPayPirates();
      }
      return {
        success: true,
        costs: {
          credits: reducedCredits,
        },
        rewards: {},
        ...outcomeDescription('game.negotiation.counterCredits', {
          amount: keyedCredits(reducedCredits),
        }),
      };
    } else {
      return {
        success: false,
        escalate: true,
        costs: {},
        rewards: {},
        ...outcomeDescription('game.negotiation.counterFailed'),
      };
    }
  }

  /**
   * @returns {boolean} Whether the hold carries medicine, which the medicine
   *   claim needs to be believed
   */
  hasMedicineAboard() {
    return carriesMedicine(this.capabilities.getShipCargo());
  }

  /**
   * Returns the outcome of claiming to carry medicine. Sympathy gives free
   * passage; without it the claim fails at resolveAcceptDemand's costs. With no
   * medicine aboard it fails at no cost.
   *
   * @param {PirateEncounter} encounter
   * @param {NegotiationStateView} gameState
   * @param {number} rng - From 0 to 1
   * @returns {ResolvedOutcome}
   */
  resolveMedicineClaim(encounter, gameState, rng) {
    if (!carriesMedicine(gameState.ship.cargo)) {
      return {
        success: false,
        costs: {},
        rewards: {},
        ...outcomeDescription('game.negotiation.medicineLie'),
      };
    }

    const success = rng < medicineClaimChance(gameState.player.karma);

    if (success) {
      return {
        success: true,
        costs: {},
        rewards: {},
        ...outcomeDescription('game.negotiation.medicineSympathy'),
      };
    } else {
      const demandPercent =
        encounter.demandPercent ??
        PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT;
      if (!this.hasTradeCargoForPirates(demandPercent)) {
        const demand = this.resolveAcceptDemand(encounter);
        return {
          ...demand,
          success: false,
          ...outcomeDescription('game.negotiation.medicineThenDemand', {
            demand: {
              key: demand.descriptionKey,
              params: demand.descriptionParams,
            },
          }),
        };
      }
      return {
        success: false,
        costs: { cargoPercent: demandPercent },
        rewards: {},
        ...outcomeDescription('game.negotiation.medicineDemand'),
      };
    }
  }

  /**
   * @param {number} percent - The share of cargo this outcome would take
   * @returns {boolean} Whether that share of the trade cargo is worth taking
   */
  hasTradeCargoForPirates(percent) {
    return hasTradeCargo(this.capabilities.getShipCargo(), percent);
  }

  /**
   * Returns the outcome of paying up: the demanded share of trade cargo when
   * that share comes to at least one unit, otherwise flat credits. A player who
   * can't pay the credits gets the kidnap or damage resolution.
   *
   * @param {PirateEncounter} [encounter] - Carries the cargo share demanded
   * @returns {ResolvedOutcome}
   */
  resolveAcceptDemand(encounter) {
    const demandPercent =
      encounter?.demandPercent ??
      PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT;
    if (this.hasTradeCargoForPirates(demandPercent)) {
      return {
        success: true,
        costs: { cargoPercent: demandPercent },
        rewards: {},
        ...outcomeDescription('game.negotiation.tributePaid'),
      };
    }

    const rng = new SeededRandom(
      buildEncounterSeed(
        this.capabilities.getDaysElapsed(),
        this.capabilities.getCurrentSystem(),
        'negotiation_payment',
        this.capabilities.getGameSeed()
      )
    );

    const { MIN_CREDIT_DEMAND, MAX_CREDIT_DEMAND } =
      PIRATE_CREDIT_DEMAND_CONFIG;
    const creditDemand = Math.round(
      MIN_CREDIT_DEMAND + rng.next() * (MAX_CREDIT_DEMAND - MIN_CREDIT_DEMAND)
    );

    if (this.capabilities.getCredits() >= creditDemand) {
      return {
        success: true,
        costs: {
          credits: creditDemand,
        },
        rewards: {},
        ...outcomeDescription('game.negotiation.creditDemand', {
          amount: keyedCredits(creditDemand),
        }),
      };
    }

    return this.resolveCannotPayPirates(rng);
  }

  /**
   * Returns what pirates do to a player who can't pay: they may seize the
   * passenger whose type has the highest kidnap weight, which is also the
   * chance they do. Otherwise they damage one ship system.
   *
   * @param {SeededRandom} [rng] - Defaults to one seeded for this payment
   * @returns {ResolvedOutcome}
   */
  resolveCannotPayPirates(
    rng = new SeededRandom(
      buildEncounterSeed(
        this.capabilities.getDaysElapsed(),
        this.capabilities.getCurrentSystem(),
        'negotiation_payment',
        this.capabilities.getGameSeed()
      )
    )
  ) {
    const activeMissions = this.capabilities.getActiveMissions();
    const passengerMissions = activeMissions.filter(
      /** @returns {m is import('@game/state/game-state').PassengerMission} */
      (m) => m.type === 'passenger' && Boolean(m.passenger)
    );

    /** @type {Record<string, number>} */
    const kidnapWeights = PIRATE_CREDIT_DEMAND_CONFIG.KIDNAP_WEIGHTS;
    const target = [...passengerMissions].sort((a, b) => {
      const wA = kidnapWeights[a.passenger.type] || 0;
      const wB = kidnapWeights[b.passenger.type] || 0;
      return wB - wA;
    })[0];
    if (target) {
      const weight = kidnapWeights[target.passenger.type] || 0;
      const rngValue = rng.next();

      if (rngValue < weight) {
        return {
          success: false,
          costs: {
            kidnappedPassengerId: target.id,
          },
          rewards: {},
          ...outcomeDescription('game.negotiation.passengerSeized', {
            name: passengerNameText(target),
          }),
        };
      }
    }

    const { MIN_PERCENT, MAX_PERCENT } =
      PIRATE_CREDIT_DEMAND_CONFIG.NO_PAYMENT_SHIP_DAMAGE;
    const damageRng = rng.next();
    const damagePercent = Math.round(
      MIN_PERCENT + damageRng * (MAX_PERCENT - MIN_PERCENT)
    );

    /** @type {import('@game/state/game-state').ShipSystem[]} */
    const systems = ['hull', 'engine', 'lifeSupport'];
    const targetSystem = rng.pickRandom(systems);

    /** @type {import('@game/state/game-state').OutcomeCosts} */
    const costs = {};
    costs[targetSystem] = damagePercent;

    return {
      success: false,
      costs,
      rewards: {},
      combat: targetSystem === 'hull',
      ...outcomeDescription('game.negotiation.shipDamaged', {
        system: targetSystem,
      }),
    };
  }
}

/** @param {number} chance */
const clampChance = (chance) => Math.max(0, Math.min(1, chance));

// Karma always applies; it is only listed once it moves the odds visibly,
// matching the combat odds.
/**
 * @param {number} karma
 * @returns {OddsModifier[]}
 */
function karmaModifiers(karma) {
  const value = calculateKarmaModifier(karma);
  if (Math.abs(value) <= COMBAT_CONFIG.MIN_DISPLAYED_MODIFIER) return [];
  return [
    karma > 0
      ? { name: t('game.combat.modifier.goodKarma'), value, type: 'bonus' }
      : { name: t('game.combat.modifier.badKarma'), value, type: 'penalty' },
  ];
}

/** @param {number} karma */
function counterProposalChance(karma) {
  return clampChance(
    NEGOTIATION_CONFIG.COUNTER_PROPOSAL.BASE_CHANCE +
      calculateKarmaModifier(karma)
  );
}

/** @param {number} karma */
function medicineClaimChance(karma) {
  return clampChance(
    NEGOTIATION_CONFIG.MEDICINE_CLAIM.SYMPATHY_CHANCE +
      calculateKarmaModifier(karma)
  );
}

/**
 * @param {readonly import('@game/state/game-state').CargoStack[]} cargo
 * @returns {boolean}
 */
function carriesMedicine(cargo) {
  return cargo.some((item) => item.good === 'medicine');
}
