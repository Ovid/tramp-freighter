/** @fileoverview Applies what an encounter or story choice costs and pays. */

import { PIRATE_CREDIT_DEMAND_CONFIG } from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { refuseUnloadableStacks } from '@game/state/cargo-stack-check.js';
import {
  passengerCargoUsed,
  percentLossUnits,
  tradeCargoUsed,
} from '@game/utils/cargo-space.js';
import { partitionExpiredMissions } from '@game/utils/mission-deadlines.js';
import { assertFaction } from '@game/utils/standing.js';
import { takenCosts } from '@game/utils/taken-costs.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} OutcomeCapabilities
 *
 * Every mutator routes through the GameCoordinator facade, so an outcome
 * uses the same entry points as every other caller.
 *
 * @property {() => import('@game/state/game-state').PlayerState} getPlayer
 *   Returns: readOnlyView of state.player
 * @property {() => import('@game/state/game-state').ShipState} getShip
 *   Returns: readOnlyView of state.ship
 * @property {function(number): void} updateFuel
 * @property {function(): number} getFuelCapacity
 * @property {function(number, number, number): void} updateShipCondition
 * @property {function(number): void} updateCredits
 * @property {function(number): void} updateDebt
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 * @property {function(): number} getCargoRemaining
 * @property {() => import('@game/state/game-state').Mission[]} getActiveMissions
 * @property {function(): void} clearHiddenCargo
 * @property {function(): void} removeRestrictedCargo
 * @property {function(): import('@game/state/game-state').FailedJob[]} failMissionsDueToCargoLoss
 * @property {function(number): void} updateTime
 * @property {function(string, string): void} failMissionById
 * @property {function('accept'|'decline'): (string|null)} resolveColeFavor
 * @property {function(string, number, string): number} modifyFactionRep
 * @property {function(number, string): number} modifyKarma
 * @property {function(number): void} modifyAllPassengerSatisfaction
 * @property {(event: import('@game/state/game-state').PassengerSatisfactionEvent) => void} updatePassengerSatisfaction
 * @property {function(): void} markDirty
 */

/**
 * @typedef {Pick<import('@game/state/game-state').GameState, 'player' | 'ship'>} PlayerAndShip
 * @typedef {import('@game/state/game-state').CargoStack} CargoStack
 * @typedef {Omit<ReturnType<typeof takenCosts>, 'credits'>} ResourcesTaken
 */

/**
 * Events that change what previewTaken reads: the fuel, condition and
 * credits a cost can take. A new read there needs its event here, or a
 * shown cost goes stale.
 */
export const TAKEN_COSTS_EVENTS = Object.freeze([
  EVENT_NAMES.FUEL_CHANGED,
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
  EVENT_NAMES.CREDITS_CHANGED,
]);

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
 * @extends {BaseManager<OutcomeCapabilities>}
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
   * had none to lose. resourcesTaken is the fuel and condition the costs
   * took, less than asked when there was less left.
   *
   * @param {import('@game/state/game-state').EncounterOutcome} outcome - From
   *   a resolver or a narrative choice's effects
   * @returns {{ salvageMessages: string[], creditsPaid: number, fineAddedToDebt: number, failedJobs: import('@game/state/game-state').FailedJob[], cargoUnitsLost: number, resourcesTaken: ResourcesTaken, favorRefusal: string|null, karmaApplied: number, factionRepApplied: Record<string, number> }}
   */
  apply(outcome) {
    this.assertAppliable(outcome);
    const caps = this.capabilities;
    const state = this.playerAndShip();
    /** @type {string[]} */
    const salvageMessages = [];
    let favorRefusal = null;
    let karmaApplied = 0;
    /** @type {Record<string, number>} */
    const factionRepApplied = {};
    const {
      creditsPaid,
      fineAddedToDebt,
      failedJobs,
      cargoUnitsLost,
      resourcesTaken,
    } = outcome.costs
      ? this.applyCosts(outcome.costs, state)
      : {
          creditsPaid: 0,
          fineAddedToDebt: 0,
          failedJobs: [],
          cargoUnitsLost: 0,
          resourcesTaken: { fuel: 0, hull: 0, engine: 0, lifeSupport: 0 },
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
      resourcesTaken,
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
    const favor = this.capabilities.getPlayer().finance?.pendingFavor;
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
   * @param {PlayerAndShip} state - The player and ship
   * @returns {{creditsPaid: number, fineAddedToDebt: number, failedJobs: import('@game/state/game-state').FailedJob[], cargoUnitsLost: number, resourcesTaken: ResourcesTaken}}
   */
  applyCosts(costs, state) {
    const caps = this.capabilities;
    let creditsPaid = 0;
    let fineAddedToDebt = 0;
    /** @type {import('@game/state/game-state').FailedJob[]} */
    let failedJobs = [];
    const { credits, ...resourcesTaken } = takenCosts(
      costs,
      this.resourcesHeld(state)
    );

    if (resourcesTaken.fuel) {
      caps.updateFuel(state.ship.fuel - resourcesTaken.fuel);
    }

    if (
      resourcesTaken.hull ||
      resourcesTaken.engine ||
      resourcesTaken.lifeSupport
    ) {
      const { hull, engine, lifeSupport } = state.ship;
      caps.updateShipCondition(
        hull - (resourcesTaken.hull ?? 0),
        engine - (resourcesTaken.engine ?? 0),
        lifeSupport - (resourcesTaken.lifeSupport ?? 0)
      );
    }

    if (costs.credits) {
      const currentCredits = state.player.credits;
      // A cost takes what the player has. A fine's unpaid rest goes onto
      // the debt; any other cost's unpaid rest is waived.
      creditsPaid = credits ?? 0;
      const unpaid = costs.credits - creditsPaid;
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

    return {
      creditsPaid,
      fineAddedToDebt,
      failedJobs,
      cargoUnitsLost,
      resourcesTaken,
    };
  }

  /**
   * What `costs` would take if applied now, so a choice can show what it
   * costs this player rather than its full price
   *
   * @param {Partial<Record<import('@game/utils/taken-costs.js').TakenResource, number>>} costs
   */
  previewTaken(costs) {
    return takenCosts(costs, this.resourcesHeld(this.playerAndShip()));
  }

  /**
   * How many of a salvage reward would fit once the outcome's days pass. A
   * job whose deadline goes by in them fails before the reward is stowed,
   * and the space its cargo and passengers took is free for the salvage.
   *
   * @param {number} qty - Units the reward offers
   * @param {number} days - Days the outcome costs before the reward
   * @returns {number}
   */
  previewSalvageFit(qty, days) {
    const { expired } = partitionExpiredMissions(
      this.capabilities.getActiveMissions(),
      this.capabilities.getPlayer().daysElapsed + days
    );
    const expiredIds = new Set(expired.map((job) => job.id));
    const freed =
      tradeCargoUsed(
        this.capabilities
          .getShip()
          .cargo.filter((stack) => expiredIds.has(stack.missionId ?? ''))
      ) + passengerCargoUsed(expired);
    return fittedQty(qty, this.capabilities.getCargoRemaining() + freed);
  }

  /**
   * The two slices outcomes read, as read-only views
   *
   * @returns {PlayerAndShip}
   */
  playerAndShip() {
    return {
      player: this.capabilities.getPlayer(),
      ship: this.capabilities.getShip(),
    };
  }

  /**
   * What costs can take from right now
   *
   * @param {PlayerAndShip} state - The player and ship
   * @returns {Record<import('@game/utils/taken-costs.js').TakenResource, number>}
   */
  resourcesHeld(state) {
    const { fuel, hull, engine, lifeSupport } = state.ship;
    return { fuel, hull, engine, lifeSupport, credits: state.player.credits };
  }

  /**
   * Returns a new hold: the hold's cargo with `rewardCargo` added, up to
   * capacity. Stacks it does not change are the hold's own. Pushes a message
   * for each reward that did not fully fit.
   *
   * @param {PlayerAndShip} state - The player and ship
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

      const qtyToAdd = fittedQty(reward.qty, availableSpace);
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

/**
 * @param {number} qty - Units offered
 * @param {number} availableSpace - Free hold space, which may be negative
 * @returns {number} The units that fit
 */
function fittedQty(qty, availableSpace) {
  return Math.max(0, Math.min(qty, availableSpace));
}

/** @param {CargoStack[]} cargo */
function countUnits(cargo) {
  return cargo.reduce((sum, item) => sum + item.qty, 0);
}
