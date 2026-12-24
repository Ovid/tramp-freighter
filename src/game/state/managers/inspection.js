/** @fileoverview Resolves customs inspections. */

import { INSPECTION_CONFIG } from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { enginePenalty } from '@game/utils/encounter-odds.js';
import {
  bribeFailureCredits,
  cooperateRepChange,
  hiddenCargoDiscoveryChance,
} from '@game/utils/inspection-rules.js';
import { reasonOf, refusal } from '@game/utils/refusal.js';
import { buildEncounterSeed, SeededRandom } from '@game/utils/seeded-random.js';
import { getShipEffect } from '@game/utils/ship-effects.js';
import { outcomeDescription } from '@i18n/keyed-text.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} InspectionCapabilities
 *
 * @property {function(): number} getDaysElapsed
 * @property {function(): string} getGameSeed
 * @property {function(): number} getCurrentSystem
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipCargo
 * @property {() => import('@game/state/game-state').CargoStack[]} getShipHiddenCargo
 * @property {function(): number} getShipEngine
 * @property {() => string[]} getShipQuirks
 * @property {() => string[]} getShipUpgrades
 * @property {function(): number} getCredits
 * @property {(systemId: number) => import('@game/state/game-state').DangerZone} getDangerZone
 * @property {(cargo: import('@game/state/game-state').CargoStack[], zone: import('@game/state/game-state').DangerZone, systemId?: number) => number} countRestrictedGoods
 *
 * @property {(flagName: keyof import('@game/state/game-state').DangerFlags) => void} incrementDangerFlag
 */

/**
 * Events that change what validateInspectionChoice,
 * getHiddenCargoDiscoveryChance and getInspectionFleeChance read: credits,
 * quirks, upgrades and the engine. A new read there needs its event here, or
 * the shown choice goes stale.
 */
export const INSPECTION_CHOICE_EVENTS = Object.freeze([
  EVENT_NAMES.CREDITS_CHANGED,
  EVENT_NAMES.QUIRKS_CHANGED,
  EVENT_NAMES.UPGRADES_CHANGED,
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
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
 * @extends {BaseManager<InspectionCapabilities>}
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
      return { valid: false, ...refusal('game.danger.notAChoice', { choice }) };
    }
    if (
      choice === 'bribe' &&
      this.capabilities.getCredits() < INSPECTION_CONFIG.BRIBE.COST
    ) {
      return { valid: false, ...refusal('game.inspection.bribeUnaffordable') };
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
   * Returns the chance this ship outruns customs. The same engine, quirks and
   * upgrades count as against pirates.
   *
   * @returns {number}
   */
  getInspectionFleeChance() {
    return (
      INSPECTION_CONFIG.FLEE.BASE_CHANCE +
      enginePenalty(this.capabilities.getShipEngine()) +
      getShipEffect(
        'evasiveChance',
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
        ...reasonOf(validation),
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
        result = this.resolveInspectionFlee(seededRng, rolls.next());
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
   *   inspection follows a failed bribe or escape, which earns no goodwill
   * @returns Inspection outcome
   */
  resolveInspectionCooperate(rng, { cooperated = true } = {}) {
    let totalFine = 0;
    let restrictedGoodsConfiscated = false;
    let hiddenCargoConfiscated = false;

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
    }

    const hiddenCargo = this.capabilities.getShipHiddenCargo();
    const hasHiddenCargo = hiddenCargo && hiddenCargo.length > 0;
    if (hasHiddenCargo) {
      const discoveryChance = this.getHiddenCargoDiscoveryChance(currentSystem);

      if (rng < discoveryChance) {
        totalFine += INSPECTION_CONFIG.COOPERATE.HIDDEN_FINE;
        hiddenCargoConfiscated = true;
      }
    }

    const repChange = cooperateRepChange({
      cooperated,
      restrictedFound: restrictedGoodsConfiscated,
      hiddenFound: hiddenCargoConfiscated,
    });

    const description = outcomeDescription('game.inspection.cooperate', {
      finding: inspectionFinding(
        hiddenCargoConfiscated,
        restrictedGoodsConfiscated
      ),
    });

    /** @type {{success: boolean, costs: {credits: number, isFine: boolean, restrictedGoodsConfiscated?: boolean, hiddenCargoConfiscated?: boolean}, rewards: {factionRep: {authorities: number, outlaws?: number}}} & ReturnType<typeof outcomeDescription>} */
    const outcome = {
      // A fine and confiscation are a bad result, whatever the choice
      success: !(restrictedGoodsConfiscated || hiddenCargoConfiscated),
      costs: {
        credits: totalFine,
        isFine: totalFine > 0,
      },
      rewards: {
        factionRep: {
          authorities: repChange.authorities,
        },
      },
      ...description,
    };

    if (restrictedGoodsConfiscated) {
      outcome.costs.restrictedGoodsConfiscated = true;
    }
    if (hiddenCargoConfiscated) {
      outcome.costs.hiddenCargoConfiscated = true;
    }
    if (repChange.outlaws > 0) {
      outcome.rewards.factionRep.outlaws = repChange.outlaws;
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
        ...outcomeDescription('game.inspection.bribeAccepted'),
      };
    }

    const inspection = this.resolveForcedInspection(inspectionRoll, {
      fine: bribeFailureCredits(),
      authorityRep: bribeRep,
    });
    return {
      success,
      costs: inspection.costs,
      rewards: inspection.rewards,
      // The clean-cargo text approves of a player who just tried a bribe
      ...outcomeDescription('game.inspection.bribeRefused', {
        finding: inspection.finding,
      }),
    };
  }

  /**
   * The inspection that follows a failed bribe or escape: Cooperate's fines
   * and confiscation without its goodwill, plus what the attempt cost.
   *
   * @param {number} rng - Random number (0-1) for hidden cargo discovery
   * @param {{fine: number, authorityRep: number}} attempt - Credits and
   *   authority standing the failed attempt costs
   */
  resolveForcedInspection(rng, { fine, authorityRep }) {
    const { costs, rewards } = this.resolveInspectionCooperate(rng, {
      cooperated: false,
    });
    return {
      costs: { ...costs, credits: fine + costs.credits, isFine: true },
      rewards: {
        factionRep: {
          ...rewards.factionRep,
          authorities: authorityRep + rewards.factionRep.authorities,
        },
      },
      finding: inspectionFinding(
        costs.hiddenCargoConfiscated,
        costs.restrictedGoodsConfiscated
      ),
    };
  }

  /**
   * Resolve flee inspection choice
   *
   * Success: the emergency burn's fuel and hull, plus authority standing
   * Failure: all of that and a fine, then the full inspection proceeds, with
   *   its own fines and confiscation
   *
   * @param {number} rng - Random number (0-1) for the escape
   * @param {number} inspectionRoll - Random number (0-1) for hidden cargo
   *   discovery when the escape fails; a separate draw, since `rng` is
   *   already known to be high
   * @returns Inspection outcome
   */
  resolveInspectionFlee(rng, inspectionRoll) {
    const { FUEL_COST, HULL_COST, FAILURE_FINE, AUTHORITY_REP_PENALTY } =
      INSPECTION_CONFIG.FLEE;
    const success = rng < this.getInspectionFleeChance();
    const burn = { fuel: FUEL_COST, hull: HULL_COST };

    if (success) {
      return {
        success,
        costs: burn,
        rewards: { factionRep: { authorities: AUTHORITY_REP_PENALTY } },
        ...outcomeDescription('game.inspection.flee'),
      };
    }

    const inspection = this.resolveForcedInspection(inspectionRoll, {
      fine: FAILURE_FINE,
      authorityRep: AUTHORITY_REP_PENALTY,
    });
    return {
      success,
      costs: { ...burn, ...inspection.costs },
      rewards: inspection.rewards,
      ...outcomeDescription('game.inspection.fleeCaught', {
        finding: inspection.finding,
      }),
    };
  }
}

/**
 * What an inspection turned up, which picks its line; hidden cargo outranks
 * restricted goods
 * @param {boolean | undefined} hidden
 * @param {boolean | undefined} restricted
 */
function inspectionFinding(hidden, restricted) {
  if (hidden) return 'hidden';
  return restricted ? 'restricted' : 'clean';
}
