import {
  COMBAT_CONFIG,
  NEGOTIATION_CONFIG,
  PIRATE_CREDIT_DEMAND_CONFIG,
} from '@game/constants.js';
import { hasTradeCargo } from '@game/utils/cargo-space.js';
import { calculateKarmaModifier } from '@game/utils/danger-utils.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';

import { BaseManager } from './base-manager.js';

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
   * @returns {{counterProposal: {finalChance: number, modifiers: Array},
   *   medicineClaim: {finalChance: number, modifiers: Array},
   *   intelOffer: {finalChance: number, modifiers: Array}}}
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
   * @param {Object} encounter - The pirate encounter object
   * @param {string} choice - Negotiation choice ('counter_proposal', 'medicine_claim', 'intel_offer', 'accept_demand')
   * @returns {Object} Negotiation outcome with success, costs, rewards, and description
   */
  resolveNegotiation(encounter, choice) {
    const seed = buildEncounterSeed(
      this.capabilities.getDaysElapsed(),
      this.capabilities.getCurrentSystem(),
      'negotiation'
    );
    const seededRng = new SeededRandom(seed);
    const rngValue = seededRng.next();

    // Build stateView for internal methods that check karma, cargo, world flags
    const stateView = {
      player: {
        karma: this.capabilities.getKarma(),
        credits: this.capabilities.getCredits(),
        daysElapsed: this.capabilities.getDaysElapsed(),
        currentSystem: this.capabilities.getCurrentSystem(),
      },
      ship: { cargo: this.capabilities.getShipCargo() },
      missions: { active: this.capabilities.getActiveMissions() },
      world: { flags: { hasPriorIntel: this.capabilities.getHasPriorIntel() } },
    };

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
   * @param {Object} encounter - The pirate encounter
   * @param {Object} gameState - Current game state
   * @param {number} rng - Random number (0-1) for success determination
   * @returns {Object} Negotiation outcome
   */
  resolveCounterProposal(encounter, gameState, rng) {
    const { COUNTER_PROPOSAL } = NEGOTIATION_CONFIG;

    const success = rng < counterProposalChance(gameState.player.karma);

    if (success) {
      if (this.hasTradeCargoForPirates()) {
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

      const reducedCredits = Math.round(
        PIRATE_CREDIT_DEMAND_CONFIG.MIN_CREDIT_DEMAND *
          PIRATE_CREDIT_DEMAND_CONFIG.COUNTER_PROPOSAL_DISCOUNT
      );
      return {
        success: true,
        costs: {
          credits: reducedCredits,
        },
        rewards: {},
        description: `Talked the pirates down to ₡${reducedCredits} in credits.`,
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
   * @param {Object} encounter - The pirate encounter
   * @param {Object} gameState - Current game state
   * @param {number} rng - Random number (0-1) for success determination
   * @returns {Object} Negotiation outcome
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
      return {
        success: false,
        costs: {
          cargoPercent:
            encounter.demandPercent ??
            PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT,
        },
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
   * @param {Object} encounter - The pirate encounter
   * @param {Object} gameState - Current game state
   * @param {number} rng - Random number (0-1) for success determination
   * @returns {Object} Negotiation outcome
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
   * Check if ship has any trade cargo for pirate tribute
   *
   * @returns {boolean} True if ship has trade cargo with qty > 0
   */
  hasTradeCargoForPirates() {
    return hasTradeCargo(this.capabilities.getShipCargo());
  }

  /**
   * Resolve accept demand negotiation choice
   *
   * If the ship has trade cargo, pays the standard cargo percentage.
   * If no trade cargo, demands flat credits instead. If player can't
   * afford credits, routes to kidnap/damage resolution.
   *
   * @param {Object} [encounter] - The pirate encounter, carrying its demand
   * @returns {Object} Negotiation outcome
   */
  resolveAcceptDemand(encounter) {
    if (this.hasTradeCargoForPirates()) {
      return {
        success: true,
        costs: {
          cargoPercent:
            encounter?.demandPercent ??
            PIRATE_CREDIT_DEMAND_CONFIG.CARGO_DEMAND_PERCENT,
        },
        rewards: {},
        description:
          'Paid the pirates their demanded tribute and continued safely.',
      };
    }

    const rng = new SeededRandom(
      buildEncounterSeed(
        this.capabilities.getDaysElapsed(),
        this.capabilities.getCurrentSystem(),
        'negotiation_payment'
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
        description: `No cargo to plunder. Pirates demanded ₡${creditDemand} in credits instead.`,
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
   * @returns {Object} Negotiation outcome with kidnap or damage costs
   */
  resolveCannotPayPirates(rng) {
    if (!rng) {
      rng = new SeededRandom(
        buildEncounterSeed(
          this.capabilities.getDaysElapsed(),
          this.capabilities.getCurrentSystem(),
          'negotiation_payment'
        )
      );
    }

    const activeMissions = this.capabilities.getActiveMissions() || [];
    const passengerMissions = activeMissions.filter(
      /** @returns {m is import('@game/state/game-state').PassengerMission} */
      (m) => m.type === 'passenger' && !!m.passenger
    );

    if (passengerMissions.length > 0) {
      const sorted = [...passengerMissions].sort((a, b) => {
        const wA =
          PIRATE_CREDIT_DEMAND_CONFIG.KIDNAP_WEIGHTS[a.passenger.type] || 0;
        const wB =
          PIRATE_CREDIT_DEMAND_CONFIG.KIDNAP_WEIGHTS[b.passenger.type] || 0;
        return wB - wA;
      });

      const target = sorted[0];
      const weight =
        PIRATE_CREDIT_DEMAND_CONFIG.KIDNAP_WEIGHTS[target.passenger.type] || 0;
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

    const systems = ['hull', 'engine', 'lifeSupport'];
    const targetSystem = rng.pickRandom(systems);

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

const clampChance = (chance) => Math.max(0, Math.min(1, chance));

// Karma always applies; it is only listed once it moves the odds visibly,
// matching the combat odds.
function karmaModifiers(karma) {
  const value = calculateKarmaModifier(karma);
  if (Math.abs(value) <= COMBAT_CONFIG.MIN_DISPLAYED_MODIFIER) return [];
  return [
    karma > 0
      ? { name: 'Good Karma', value, type: 'bonus' }
      : { name: 'Bad Karma', value, type: 'penalty' },
  ];
}

function counterProposalChance(karma) {
  return clampChance(
    NEGOTIATION_CONFIG.COUNTER_PROPOSAL.BASE_CHANCE +
      calculateKarmaModifier(karma)
  );
}

function intelOfferChance(karma) {
  return clampChance(
    NEGOTIATION_CONFIG.INTEL_OFFER.BASE_SUCCESS_RATE +
      calculateKarmaModifier(karma)
  );
}

function medicineClaimChance(karma) {
  return clampChance(
    NEGOTIATION_CONFIG.MEDICINE_CLAIM.SYMPATHY_CHANCE +
      calculateKarmaModifier(karma)
  );
}
