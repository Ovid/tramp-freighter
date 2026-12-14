import { INSPECTION_CONFIG } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import {
  bribeFailureCredits,
  hiddenCargoDiscoveryChance,
} from '@game/utils/danger-utils.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { getShipEffect } from '@game/utils/ship-effects.js';

import { BaseManager } from './base-manager.js';

/**
 * Events that change what validateInspectionChoice and
 * getHiddenCargoDiscoveryChance read: credits, quirks and upgrades. A new
 * read there needs its event here, or the shown choice goes stale.
 */
export const INSPECTION_CHOICE_EVENTS = Object.freeze([
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.QUIRKS_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
]);

const INSPECTION_CHOICES = Object.freeze(['cooperate', 'bribe', 'flee']);

/**
 * InspectionManager - Handles customs inspection resolution
 *
 * Extracted from DangerManager. Resolves inspection choices:
 * cooperate, bribe, flee.
 *
 * Feature: danger-system, Property 7: Inspection Outcomes
 * Validates: Requirements 5.3-5.11, 8.4, 8.5, 8.7, 11.8
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').InspectionCapabilities>}
 */
export class InspectionManager extends BaseManager {
  /**
   * Returns whether the player can take `choice`, and why not. Only the
   * bribe has a cost the player must be able to pay up front.
   *
   * @param {string} choice - Inspection choice ('cooperate', 'bribe', 'flee')
   * @returns {{valid: false, reason: string} | {valid: true, reason: null}}
   */
  validateInspectionChoice(choice) {
    if (!INSPECTION_CHOICES.includes(choice)) {
      return { valid: false, reason: `"${choice}" is not a choice here` };
    }
    if (
      choice === 'bribe' &&
      this.capabilities.getCredits() < INSPECTION_CONFIG.BRIBE.COST
    ) {
      return { valid: false, reason: 'Not enough credits for the bribe' };
    }
    return { valid: true, reason: null };
  }

  /**
   * Returns the chance an inspection at `systemId` finds hidden cargo on
   * this ship. The panel quotes it and the inspection rolls against it, so
   * the odds shown are the odds played.
   *
   * @param {number} systemId
   * @returns {number}
   */
  getHiddenCargoDiscoveryChance(systemId) {
    return hiddenCargoDiscoveryChance(
      this.capabilities.getDangerZone(systemId),
      systemId,
      getShipEffect(
        'hiddenCargoDiscovery',
        this.capabilities.getShipQuirks(),
        this.capabilities.getShipUpgrades()
      )
    );
  }

  /**
   * Resolve an inspection choice and return the outcome
   *
   * @param {string} choice - Inspection choice ('cooperate', 'bribe', 'flee')
   * @returns Inspection outcome with success, costs, rewards, and
   *   description; or { refused: true, reason } when the check refuses
   *   `choice`, with nothing changed
   */
  resolveInspection(choice) {
    const validation = this.validateInspectionChoice(choice);
    if (!validation.valid) {
      return /** @satisfies {import('@game/state/game-state').RefusedOutcome} */ ({
        refused: true,
        reason: validation.reason,
      });
    }
    const seed = buildEncounterSeed(
      this.capabilities.getDaysElapsed(),
      this.capabilities.getCurrentSystem(),
      'inspection',
      this.capabilities.getGameSeed()
    );
    const rolls = new SeededRandom(seed);
    const seededRng = rolls.next();

    let result;
    switch (choice) {
      case 'cooperate':
        result = this.resolveInspectionCooperate(seededRng);
        this.capabilities.incrementDangerFlag('inspectionsPassed');
        break;
      case 'bribe':
        result = this.resolveInspectionBribe(seededRng, rolls.next());
        this.capabilities.incrementDangerFlag('inspectionsBribed');
        break;
      case 'flee':
        result = this.resolveInspectionFlee();
        this.capabilities.incrementDangerFlag('inspectionsFled');
        break;
      default:
        throw new Error(`Unknown inspection choice: ${choice}`);
    }

    return result;
  }

  /**
   * Resolve cooperate inspection choice
   *
   * Cooperate complies with the inspection, confiscating restricted goods
   * and imposing fines. Hidden cargo may be discovered based on security level.
   *
   * @param {number} rng - Random number (0-1) for hidden cargo discovery
   * @param {{cooperated?: boolean}} [options] - cooperated is false when the
   *   inspection follows a failed bribe, which earns no goodwill
   * @returns Inspection outcome
   */
  resolveInspectionCooperate(rng, { cooperated = true } = {}) {
    let totalFine = 0;
    let restrictedGoodsConfiscated = false;
    let hiddenCargoConfiscated = false;
    let authorityRepChange = cooperated
      ? INSPECTION_CONFIG.COOPERATE.AUTHORITY_REP_GAIN
      : 0;
    let outlawRepChange = 0;

    const currentSystem = this.capabilities.getCurrentSystem() || 0;
    const zone = this.capabilities.getDangerZone(currentSystem);
    const cargo = this.capabilities.getShipCargo() || [];
    const restrictedCount = this.capabilities.countRestrictedGoods(
      cargo,
      zone,
      currentSystem
    );
    const hasRestrictedGoods = restrictedCount > 0;
    if (hasRestrictedGoods) {
      totalFine += INSPECTION_CONFIG.COOPERATE.RESTRICTED_FINE;
      restrictedGoodsConfiscated = true;
      authorityRepChange +=
        INSPECTION_CONFIG.REPUTATION_PENALTIES.RESTRICTED_GOODS;
    }

    const hiddenCargo = this.capabilities.getShipHiddenCargo();
    const hasHiddenCargo = hiddenCargo && hiddenCargo.length > 0;
    if (hasHiddenCargo) {
      const discoveryChance = this.getHiddenCargoDiscoveryChance(currentSystem);

      if (rng < discoveryChance) {
        totalFine += INSPECTION_CONFIG.COOPERATE.HIDDEN_FINE;
        hiddenCargoConfiscated = true;
        // Adds like the fines do; the Cooperate preview lists each change
        authorityRepChange +=
          INSPECTION_CONFIG.REPUTATION_PENALTIES.HIDDEN_CARGO;
        outlawRepChange =
          INSPECTION_CONFIG.REPUTATION_PENALTIES.SMUGGLING_OUTLAW_BONUS;
      }
    }

    let description;
    if (restrictedGoodsConfiscated || hiddenCargoConfiscated) {
      if (hiddenCargoConfiscated) {
        description =
          'They found the hidden compartment. This is going to be expensive.';
      } else {
        description =
          "The inspector's expression hardens. Restricted goods. There will be a fine.";
      }
    } else {
      description =
        'Inspection complete. Everything checks out. The inspector nods approvingly.';
    }

    /** @type {{success: boolean, costs: {credits: number, isFine: boolean, restrictedGoodsConfiscated?: boolean, hiddenCargoConfiscated?: boolean}, rewards: {factionRep: {authorities: number, outlaws?: number}}, description: string}} */
    const outcome = {
      // A fine and confiscation are a bad result, whatever the choice
      success: !(restrictedGoodsConfiscated || hiddenCargoConfiscated),
      costs: {
        credits: totalFine,
        isFine: totalFine > 0,
      },
      rewards: {
        factionRep: {
          authorities: authorityRepChange,
        },
      },
      description,
    };

    if (restrictedGoodsConfiscated) {
      outcome.costs.restrictedGoodsConfiscated = true;
    }
    if (hiddenCargoConfiscated) {
      outcome.costs.hiddenCargoConfiscated = true;
    }
    if (outlawRepChange > 0) {
      outcome.rewards.factionRep.outlaws = outlawRepChange;
    }

    return outcome;
  }

  /**
   * Resolve bribery inspection choice
   *
   * Success rate: 60% base chance
   * Success: Pay bribe cost, avoid the inspection
   * Failure: Pay bribe cost + additional fine, then the full inspection
   *   proceeds, with its own fines and confiscation
   *
   * @param {number} rng - Random number (0-1) for bribery success
   * @param {number} inspectionRoll - Random number (0-1) for hidden cargo
   *   discovery when the bribe fails; a separate draw, since `rng` is
   *   already known to be high
   * @returns Inspection outcome
   */
  resolveInspectionBribe(rng, inspectionRoll) {
    const success = rng < INSPECTION_CONFIG.BRIBE.BASE_CHANCE;
    const bribeRep = INSPECTION_CONFIG.BRIBE.AUTHORITY_REP_PENALTY;

    if (success) {
      return {
        success,
        costs: { credits: INSPECTION_CONFIG.BRIBE.COST },
        rewards: { factionRep: { authorities: bribeRep } },
        description:
          'The inspector pockets your credits and waves you through. You doubt this stays off the books.',
      };
    }

    const inspection = this.resolveInspectionCooperate(inspectionRoll, {
      cooperated: false,
    });
    return {
      success,
      costs: {
        ...inspection.costs,
        credits: bribeFailureCredits() + inspection.costs.credits,
        isFine: true,
      },
      rewards: {
        factionRep: {
          ...inspection.rewards.factionRep,
          authorities: bribeRep + inspection.rewards.factionRep.authorities,
        },
      },
      // The clean-cargo text approves of a player who just tried a bribe
      description: `The inspector refuses your credits, fines you for the attempt, and orders a full inspection. ${inspection.success ? 'It turns up nothing else.' : inspection.description}`,
    };
  }

  /**
   * Resolve flee inspection choice
   *
   * Applies fuel and hull costs from an emergency burn, plus authority
   * reputation penalties.
   *
   * @returns Inspection outcome
   */
  resolveInspectionFlee() {
    return {
      // The escape always works; its costs are what the preview promised
      success: true,
      costs: {
        fuel: INSPECTION_CONFIG.FLEE.FUEL_COST,
        hull: INSPECTION_CONFIG.FLEE.HULL_COST,
      },
      rewards: {
        factionRep: {
          authorities: INSPECTION_CONFIG.FLEE.AUTHORITY_REP_PENALTY,
        },
      },
      description:
        'You punch the throttle and break away. The emergency burn costs fuel and rattles the hull.',
    };
  }
}
