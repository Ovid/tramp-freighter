import { PIRATE_CREDIT_DEMAND_CONFIG } from '@game/constants.js';
import { refuseUnloadableStacks } from '@game/state/state-validators.js';
import { percentLossUnits } from '@game/utils/cargo-space.js';
import { unpaidCredits } from '@game/utils/danger-utils.js';
import { assertFaction } from '@game/utils/standing.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {import('@game/state/game-state').GameState} GameState
 * @typedef {import('@game/state/game-state').CargoStack} CargoStack
 */

/**
 * Applies the costs and rewards of a resolved encounter or narrative choice.
 *
 * The writes run in a fixed order that later writes depend on: hidden and
 * restricted cargo are removed before missions are failed for lost cargo,
 * and rewards are applied after the time cost, whose tick can remove expired
 * mission cargo in place. The writes are not atomic, so apply checks first
 * the names and bounds a write would throw on; a write that throws anyway
 * leaves the earlier ones applied.
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').OutcomeCapabilities>}
 */
export class OutcomeManager extends BaseManager {
  /**
   * Returns what the player needs told beyond the costs and rewards:
   * salvage that did not fit in the hold, the credits a cost actually took
   * (less than asked when they couldn't cover it), the part of a fine they couldn't
   * pay (it went onto the debt), and the titles of jobs that failed
   * because their cargo was lost, and why taking Cole's favor was refused
   * (null when it wasn't). karmaApplied and factionRepApplied are the
   * changes actually made, smaller than asked when a standing hit its bound.
   * cargoUnitsLost counts the units a cargo loss removed, 0 when the hold
   * had none to lose.
   *
   * @param {import('@game/state/game-state').EncounterOutcome} outcome - From
   *   a resolver or a narrative choice's effects
   * @returns {{ salvageMessages: string[], creditsPaid: number, fineAddedToDebt: number, failedJobs: import('@game/state/game-state').FailedJob[], cargoUnitsLost: number, favorRefusal: string|null, karmaApplied: number, factionRepApplied: Record<string, number> }}
   */
  apply(outcome) {
    this.assertAppliable(outcome);
    const caps = this.capabilities;
    const state = caps.getState();
    /** @type {string[]} */
    const salvageMessages = [];
    let favorRefusal = null;
    let karmaApplied = 0;
    /** @type {Record<string, number>} */
    const factionRepApplied = {};
    const { creditsPaid, fineAddedToDebt, failedJobs, cargoUnitsLost } =
      outcome.costs
        ? this.applyCosts(outcome.costs, state)
        : {
            creditsPaid: 0,
            fineAddedToDebt: 0,
            failedJobs: [],
            cargoUnitsLost: 0,
          };

    if (outcome.rewards) {
      const { rewards } = outcome;

      if (rewards.coleFavor) {
        favorRefusal = caps.resolveColeFavor(rewards.coleFavor);
      }

      if (rewards.credits) {
        caps.updateCredits(state.player.credits + rewards.credits);
      }

      if (rewards.fuelMinimum) {
        caps.updateFuel(Math.max(state.ship.fuel, rewards.fuelMinimum));
      }

      if (rewards.karma) {
        karmaApplied = caps.modifyKarma(rewards.karma, 'encounter_resolution');
      }

      if (rewards.factionRep) {
        Object.entries(rewards.factionRep).forEach(([faction, change]) => {
          factionRepApplied[faction] = caps.modifyFactionRep(
            faction,
            change,
            'encounter_resolution'
          );
        });
      }

      if (rewards.cargo) {
        caps.updateCargo(
          this.mergeSalvage(state, rewards.cargo, salvageMessages)
        );
      }

      if (rewards.passengerSatisfaction) {
        caps.modifyAllPassengerSatisfaction(rewards.passengerSatisfaction);
      }
    }

    if (outcome.combat) {
      caps.updatePassengerSatisfaction('combat');
    }

    caps.markDirty();

    return {
      salvageMessages,
      creditsPaid,
      fineAddedToDebt,
      failedJobs,
      cargoUnitsLost,
      favorRefusal,
      karmaApplied,
      factionRepApplied,
    };
  }

  /**
   * Throws on what a write below would reject, so a bad outcome changes
   * nothing instead of leaving the writes before it applied.
   *
   * @param {import('@game/state/game-state').EncounterOutcome} outcome
   */
  assertAppliable(outcome) {
    Object.keys(outcome.rewards?.factionRep ?? {}).forEach(assertFaction);
    // Salvage lands in the hold as these stacks, after the credits and the
    // standing changes are already paid
    refuseUnloadableStacks(outcome.rewards?.cargo ?? [], 'rewards.cargo');
    const fuelMinimum = outcome.rewards?.fuelMinimum;
    if (fuelMinimum) {
      const capacity = this.capabilities.getFuelCapacity();
      if (fuelMinimum > capacity) {
        throw new Error(
          `Invalid fuel minimum: ${fuelMinimum}. The tank holds ${capacity}.`
        );
      }
    }
    // The days tick before the favor is answered, and a checkpoint in them
    // can replace the favor checked here with one nobody checked
    if (outcome.rewards?.coleFavor && outcome.costs?.days) {
      throw new Error('A Cole favor answer cannot also cost days');
    }
    const favor = this.capabilities.getState().player.finance?.pendingFavor;
    if (
      outcome.rewards?.coleFavor === 'accept' &&
      favor &&
      favor.mission.requirements.deadline === undefined
    ) {
      throw new Error(`Job ${favor.mission.id} has no deadline`);
    }
  }

  /**
   * @param {import('@game/state/game-state').OutcomeCosts} costs
   * @param {GameState} state - Live game state
   * @returns {{creditsPaid: number, fineAddedToDebt: number, failedJobs: import('@game/state/game-state').FailedJob[], cargoUnitsLost: number}}
   */
  applyCosts(costs, state) {
    const caps = this.capabilities;
    let creditsPaid = 0;
    let fineAddedToDebt = 0;
    /** @type {import('@game/state/game-state').FailedJob[]} */
    let failedJobs = [];

    if (costs.fuel) {
      caps.updateFuel(Math.max(0, state.ship.fuel - costs.fuel));
    }

    if (costs.hull || costs.engine || costs.lifeSupport) {
      const { hull, engine, lifeSupport } = state.ship;
      caps.updateShipCondition(
        Math.max(0, hull - (costs.hull ?? 0)),
        Math.max(0, engine - (costs.engine ?? 0)),
        Math.max(0, lifeSupport - (costs.lifeSupport ?? 0))
      );
    }

    if (costs.credits) {
      const currentCredits = state.player.credits;
      // A cost takes what the player has. A fine's unpaid rest goes onto
      // the debt; any other cost's unpaid rest is waived.
      const unpaid = unpaidCredits(costs.credits, currentCredits);
      creditsPaid = costs.credits - unpaid;
      caps.updateCredits(currentCredits - creditsPaid);
      if (costs.isFine && unpaid > 0) {
        caps.updateDebt(state.player.debt + unpaid);
        fineAddedToDebt = unpaid;
      }
    }

    const unitsBefore = countUnits(state.ship.cargo);
    if (costs.cargoLoss === true) {
      caps.updateCargo([]);
    } else if (costs.cargoPercent) {
      const percent = costs.cargoPercent;
      caps.updateCargo(
        state.ship.cargo
          .map((item) =>
            item.missionId && !costs.includeJobCargo
              ? item
              : { ...item, qty: item.qty - percentLossUnits(item.qty, percent) }
          )
          .filter((item) => item.qty > 0)
      );
    }
    const cargoUnitsLost = unitsBefore - countUnits(state.ship.cargo);

    if (costs.hiddenCargoConfiscated) {
      caps.clearHiddenCargo();
    }

    if (costs.restrictedGoodsConfiscated) {
      caps.removeRestrictedCargo();
    }

    if (
      costs.cargoLoss ||
      costs.cargoPercent ||
      costs.restrictedGoodsConfiscated ||
      costs.hiddenCargoConfiscated
    ) {
      failedJobs = caps.failMissionsDueToCargoLoss();
    }

    if (costs.days) {
      caps.updateTime(state.player.daysElapsed + costs.days);
      // One flat drop however many days: the deadline already charges for
      // the days themselves.
      caps.updatePassengerSatisfaction('delay');
    }

    if (costs.kidnappedPassengerId) {
      caps.failMissionById(costs.kidnappedPassengerId, 'passenger_kidnapped');

      const { KIDNAP_FACTION_PENALTY, KIDNAP_KARMA_PENALTY } =
        PIRATE_CREDIT_DEMAND_CONFIG;
      Object.entries(KIDNAP_FACTION_PENALTY).forEach(([faction, change]) => {
        caps.modifyFactionRep(faction, change, 'passenger_kidnapped');
      });
      caps.modifyKarma(KIDNAP_KARMA_PENALTY, 'passenger_kidnapped');
    }

    if (costs.passengerSatisfaction) {
      caps.modifyAllPassengerSatisfaction(-costs.passengerSatisfaction);
    }

    return { creditsPaid, fineAddedToDebt, failedJobs, cargoUnitsLost };
  }

  /**
   * Returns a new hold: the hold's cargo with `rewardCargo` added, up to
   * capacity. Stacks it does not change are the hold's own. Pushes a message
   * for each reward that did not fully fit.
   *
   * @param {GameState} state - Live game state
   * @param {import('@game/state/game-state').SalvageReward[]} rewardCargo
   * @param {string[]} salvageMessages - Receives player-facing notes
   * @returns {CargoStack[]}
   */
  mergeSalvage(state, rewardCargo, salvageMessages) {
    const cargo = [...state.ship.cargo];
    // Passengers take hold space too; getCargoRemaining counts them
    let availableSpace = this.capabilities.getCargoRemaining();

    for (const reward of rewardCargo) {
      if (availableSpace <= 0) {
        salvageMessages.push(t('game.outcome.holdFull'));
        break;
      }

      const qtyToAdd = Math.min(reward.qty, availableSpace);
      if (qtyToAdd < reward.qty) {
        salvageMessages.push(
          t('game.outcome.partialFit', { fitted: qtyToAdd, total: reward.qty })
        );
      }

      // Never into a mission stack: salvage there would be unsellable and
      // removed with the mission. Never across buy systems (ADR 0005)
      const index = cargo.findIndex(
        (item) =>
          item.good === reward.good &&
          item.buyPrice === reward.buyPrice &&
          item.buySystem === state.player.currentSystem &&
          !item.missionId
      );
      const existing = cargo[index];
      if (existing) {
        cargo[index] = { ...existing, qty: existing.qty + qtyToAdd };
      } else {
        cargo.push({
          good: reward.good,
          qty: qtyToAdd,
          buyPrice: reward.buyPrice,
          buySystem: state.player.currentSystem,
          salvaged: true,
          buyDate: state.player.daysElapsed,
        });
      }

      availableSpace -= qtyToAdd;
    }

    return cargo;
  }
}

/** @param {CargoStack[]} cargo */
function countUnits(cargo) {
  return cargo.reduce((sum, item) => sum + item.qty, 0);
}
