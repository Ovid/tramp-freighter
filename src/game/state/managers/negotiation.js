import {
  COMBAT_CONFIG,
  NEGOTIATION_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
} from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { hasTradeCargo } from '@game/utils/cargo-space.js';
import {
  calculateKarmaModifier,
  counterProposalCredits,
} from '@game/utils/danger-utils.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { formatCredits } from '@game/utils/string-utils.js';

import { BaseManager } from './base-manager.js';

/**
 * Events that change what getNegotiationOdds reads: karma. A new read there
 * needs its event here, or the shown odds go stale.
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
 *   world: {flags: {hasPriorIntel: boolean}},
 * }} NegotiationStateView
 */

/**
 * NegotiationManager - Handles pirate negotiation resolution
 *
 * Extracted from DangerManager. Resolves dialogue-based pirate encounter options:
 * counter-proposal, medicine claim, intel offer, accept demand.
 *
 * Feature: danger-system, Property 6: Negotiation Outcomes
 * Validates: Requirements 4.1-4.11, 8.7, 9.4, 9.10
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').NegotiationCapabilities>}
 */
export class NegotiationManager extends BaseManager {
  /**
   * Success chances the negotiation resolvers roll against, with the
   * modifiers to list beside them.
   * @returns {{counterProposal: Odds, medicineClaim: Odds, intelOffer: Odds}}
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
      intelOffer: {
        finalChance: intelOfferChance(karma),
        modifiers: [...modifiers],
      },
    };
  }

  /**
   * Resolve a negotiation choice and return the outcome
   *
   * @param {PirateEncounter} encounter
   * @param {string} choice - Negotiation choice ('counter_proposal', 'medicine_claim', 'intel_offer', 'accept_demand')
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

    // Build stateView for internal methods that check karma, cargo, world flags
    /** @type {NegotiationStateView} */
    const stateView = {
      player: { karma: this.capabilities.getKarma() },
      ship: { cargo: this.capabilities.getShipCargo() },
      world: { flags: { hasPriorIntel: this.capabilities.getHasPriorIntel() } },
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
      case 'intel_offer':
        result = this.resolveIntelOffer(encounter, stateView, rngValue);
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
   * Resolve counter-proposal negotiation choice
   *
   * Success rate: 60% base chance + karma modifier
   * Success: 10% cargo payment instead of full demand
   * Failure: +10% enemy strength increase, forces combat
   *
   * @param {PirateEncounter} encounter
   * @param {NegotiationStateView} gameState
   * @param {number} rng - Random number (0-1) for success determination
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
          description:
            'Successfully negotiated a reduced payment with the pirates.',
        };
      }

      const reducedCredits = counterProposalCredits();
      return {
        success: true,
        costs: {
          credits: reducedCredits,
        },
        rewards: {},
        description: `Talked the pirates down to ${formatCredits(reducedCredits)} in credits.`,
      };
    } else {
      return {
        success: false,
        escalate: true,
        costs: {},
        rewards: {},
        description: "The pirates don't take kindly to your offer.",
      };
    }
  }

  /**
   * Resolve medicine claim negotiation choice
   *
   * Success rate: 40% sympathy chance if medicine present
   * Success: Free passage
   * Failure: Forces combat or other consequence
   *
   * @param {PirateEncounter} encounter
   * @param {NegotiationStateView} gameState
   * @param {number} rng - Random number (0-1) for success determination
   * @returns {ResolvedOutcome}
   */
  resolveMedicineClaim(encounter, gameState, rng) {
    const hasMedicine = gameState.ship.cargo.some(
      (item) => item.good === 'medicine'
    );

    if (!hasMedicine) {
      return {
        success: false,
        costs: {},
        rewards: {},
        description:
          'Pirates discovered you have no medicine. They see through the lie.',
      };
    }

    const success = rng < medicineClaimChance(gameState.player.karma);

    if (success) {
      return {
        success: true,
        costs: {},
        rewards: {},
        description:
          'Pirates showed sympathy for your medical mission and let you pass.',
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
          description: `Pirates acknowledged your medicine but still demanded payment. ${demand.description}`,
        };
      }
      return {
        success: false,
        costs: { cargoPercent: demandPercent },
        rewards: {},
        description:
          'Pirates acknowledged your medicine but still demanded payment.',
      };
    }
  }

  /**
   * Resolve intel offer negotiation choice
   *
   * Success: Free passage, +3 outlaw reputation for cooperating with pirates
   * Failure: Reputation penalty if discovered, forces combat
   *
   * @param {PirateEncounter} encounter
   * @param {NegotiationStateView} gameState
   * @param {number} rng - Random number (0-1) for success determination
   * @returns {ResolvedOutcome}
   */
  resolveIntelOffer(encounter, gameState, rng) {
    const { INTEL_OFFER } = NEGOTIATION_CONFIG;

    const hasPriorIntel = gameState.world.flags?.hasPriorIntel || false;

    if (!hasPriorIntel) {
      return {
        success: false,
        costs: {},
        rewards: {},
        description: 'You have nothing the pirates want.',
      };
    }

    const success = rng < intelOfferChance(gameState.player.karma);

    if (success) {
      return {
        success: true,
        costs: {},
        rewards: {
          factionRep: {
            outlaws: INTEL_OFFER.OUTLAW_REP_GAIN,
          },
        },
        description:
          'Pirates accepted your intelligence and let you pass. Your cooperation was noted.',
      };
    } else {
      return {
        success: false,
        costs: {},
        rewards: {
          factionRep: {
            authorities: INTEL_OFFER.SUCCESS_REP_PENALTY,
          },
        },
        description:
          'Pirates rejected your intelligence offer and became suspicious.',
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
   * Resolve accept demand negotiation choice
   *
   * Takes the demanded share of trade cargo when that share comes to at
   * least one unit; otherwise demands flat credits. A player who can't pay
   * the credits gets the kidnap/damage resolution.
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
        description:
          'Paid the pirates their demanded tribute and continued safely.',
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
        description: `The pirates have no use for your cargo. They demanded ${formatCredits(creditDemand)} in credits instead.`,
      };
    }

    return this.resolveCannotPayPirates(rng);
  }

  /**
   * Resolve situation when player can't pay pirate credit demand
   *
   * If active passenger missions exist, pirates may kidnap the highest-value
   * passenger (weighted by type). Otherwise, pirates damage the ship.
   *
   * @param {SeededRandom} [rng] - Seeded RNG instance (created internally if not provided)
   * @returns {ResolvedOutcome} Kidnap or damage costs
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
    const activeMissions = this.capabilities.getActiveMissions() || [];
    const passengerMissions = activeMissions.filter(
      /** @returns {m is import('@game/state/game-state').PassengerMission} */
      (m) => m.type === 'passenger' && Boolean(m.passenger)
    );

    /** @type {Record<string, number>} */
    const kidnapWeights = PIRATE_CREDIT_DEMAND_CONFIG.KIDNAP_WEIGHTS;
    if (passengerMissions.length > 0) {
      const sorted = [...passengerMissions].sort((a, b) => {
        const wA = kidnapWeights[a.passenger.type] || 0;
        const wB = kidnapWeights[b.passenger.type] || 0;
        return wB - wA;
      });

      const target = sorted[0];
      const weight = kidnapWeights[target.passenger.type] || 0;
      const rngValue = rng.next();

      if (rngValue < weight) {
        return {
          success: false,
          costs: {
            kidnappedPassengerId: target.id,
          },
          rewards: {},
          description: `You couldn't pay. The pirates seized your passenger, ${target.passenger.name}.`,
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
      description: `You couldn't pay. Pirates damaged your ${targetSystem === 'lifeSupport' ? 'life support' : targetSystem} before leaving.`,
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
      ? { name: 'Good Karma', value, type: 'bonus' }
      : { name: 'Bad Karma', value, type: 'penalty' },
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
function intelOfferChance(karma) {
  return clampChance(
    NEGOTIATION_CONFIG.INTEL_OFFER.BASE_SUCCESS_RATE +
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
