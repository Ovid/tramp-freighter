/** @fileoverview Applies what an encounter or story choice costs and pays. */

import { PIRATE_CREDIT_DEMAND_CONFIG } from '@game/constants/danger.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { refuseUnloadableStacks } from '@game/state/cargo-stack-check.js';
import {
  holdUsed,
  percentLossUnits,
  totalUnits,
} from '@game/utils/cargo-space.js';
import { partitionExpiredMissions } from '@game/utils/mission-deadlines.js';
import { assertFaction } from '@game/utils/standing.js';
import { takenCosts } from '@game/utils/taken-costs.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} OutcomeCapabilities
 *
 * @property {() => import('@game/state/game-state').PlayerState} getPlayer
 * @property {() => import('@game/state/game-state').ShipState} getShip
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
 * @property {function(number): void} advanceTime
 *   Holds the time checks until the next passage of time or jump arrival
 * @property {(missionId: string) => import('@game/state/game-state').FailedJob|null} failKidnappedPassengerJob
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
 * What was taken, as the player sees it: a worn hull is a fraction, and the
 * HUD shows it whole. For display only; the ship loses the exact amount.
 *
 * @param {ResourcesTaken} taken
 * @returns {ResourcesTaken}
 */
const shownTaken = ({ fuel, hull, engine, lifeSupport }) => ({
  fuel: Math.round(fuel),
  hull: Math.round(hull),
  engine: Math.round(engine),
  lifeSupport: Math.round(lifeSupport),
});

/**
 * Events that change what previewTaken reads. A new read there needs its
 * event here, or a shown cost goes stale.
 */
export const TAKEN_COSTS_EVENTS = Object.freeze([
  EVENT_NAMES.FUEL_CHANGED,
  EVENT_NAMES.SHIP_CONDITION_CHANGED,
  EVENT_NAMES.CREDITS_CHANGED,
]);

/**
 * The writes run in a fixed order that later ones depend on: hidden and
 * restricted cargo go before jobs fail for lost cargo, and rewards come after
 * the time cost, whose tick can remove expired mission cargo.
 *
 * The writes are not atomic. apply first checks the names and bounds a write
 * would throw on, but a write that throws anyway leaves the earlier ones
 * applied.
 *
 * @extends {BaseManager<OutcomeCapabilities>}
 */
export class OutcomeManager extends BaseManager {
  /**
   * Returns what the player needs told beyond the costs and rewards asked for:
   * - creditsPaid and resourcesTaken are what was taken, less than asked when
   *   the player had less. resourcesTaken is rounded for display.
   * - karmaApplied and factionRepApplied are the changes the rewards and a
   *   kidnapping made, smaller than asked at a standing's bound. A job failed
   *   for lost cargo carries its own in failedJobs.
   * - fineAddedToDebt is the part of a fine the player couldn't pay.
   * - cargoUnitsLost leaves out confiscated cargo.
   * - failedJobs are the jobs that failed because their cargo was lost, and a
   *   favor of Cole's whose passenger was kidnapped.
   * - a job board that a failure closed is not returned; a queued failure
   *   notice reports it.
   * - favorRefusal is why taking Cole's favor was refused, null when it wasn't.
   * - salvageMessages covers salvage that did not fit in the hold.
   *
   * Throws, changing nothing, on an outcome assertAppliable rejects.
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
    const {
      creditsPaid,
      fineAddedToDebt,
      failedJobs,
      cargoUnitsLost,
      resourcesTaken,
      kidnapKarma,
      kidnapFactionRep,
    } = outcome.costs
      ? this.applyCosts(outcome.costs, state)
      : {
          creditsPaid: 0,
          fineAddedToDebt: 0,
          failedJobs: [],
          cargoUnitsLost: 0,
          resourcesTaken: { fuel: 0, hull: 0, engine: 0, lifeSupport: 0 },
          kidnapKarma: 0,
          kidnapFactionRep: {},
        };
    let karmaApplied = kidnapKarma;
    const factionRepApplied = { ...kidnapFactionRep };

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
        karmaApplied += caps.modifyKarma(rewards.karma, 'encounter_resolution');
      }

      if (rewards.factionRep) {
        Object.entries(rewards.factionRep).forEach(([faction, change]) => {
          factionRepApplied[faction] =
            (factionRepApplied[faction] ?? 0) +
            caps.modifyFactionRep(faction, change, 'encounter_resolution');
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
   * Throws on what a later write would reject, so a bad outcome changes nothing
   * instead of leaving the earlier writes applied.
   *
   * @param {import('@game/state/game-state').EncounterOutcome} outcome
   */
  assertAppliable(outcome) {
    Object.keys(outcome.rewards?.factionRep ?? {}).forEach(assertFaction);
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
    // The days tick before the favor is answered, and a checkpoint in them could
    // replace the favor checked here with an unchecked one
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
   * @param {PlayerAndShip} state
   * @returns {{creditsPaid: number, fineAddedToDebt: number, failedJobs: import('@game/state/game-state').FailedJob[], cargoUnitsLost: number, resourcesTaken: ResourcesTaken, kidnapKarma: number, kidnapFactionRep: Record<string, number>}}
   */
  applyCosts(costs, state) {
    const caps = this.capabilities;
    let creditsPaid = 0;
    let fineAddedToDebt = 0;
    /** @type {import('@game/state/game-state').FailedJob[]} */
    let failedJobs = [];
    let kidnapKarma = 0;
    /** @type {Record<string, number>} */
    let kidnapFactionRep = {};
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
      // A fine's unpaid rest goes onto the debt; any other cost's is waived
      creditsPaid = credits ?? 0;
      const unpaid = costs.credits - creditsPaid;
      caps.updateCredits(currentCredits - creditsPaid);
      if (costs.isFine && unpaid > 0) {
        caps.updateDebt(state.player.debt + unpaid);
        fineAddedToDebt = unpaid;
      }
    }

    const unitsBefore = totalUnits(state.ship.cargo);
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
    const cargoUnitsLost = unitsBefore - totalUnits(state.ship.cargo);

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
      caps.advanceTime(state.player.daysElapsed + costs.days);
      // One flat drop however many days, because the deadline already charges for
      // the days themselves
      caps.updatePassengerSatisfaction('delay');
    }

    if (costs.kidnappedPassengerId) {
      // Compared before and after, because failing the passenger's job costs
      // standing too and doesn't report it
      const karmaBefore = state.player.karma;
      const factionsBefore = { ...state.player.factions };
      const coleJob = caps.failKidnappedPassengerJob(
        costs.kidnappedPassengerId
      );
      // Copied, because the list a cargo loss returned is read-only
      if (coleJob) failedJobs = [...failedJobs, coleJob];

      const { KIDNAP_FACTION_PENALTY, KIDNAP_KARMA_PENALTY } =
        PIRATE_CREDIT_DEMAND_CONFIG;
      Object.entries(KIDNAP_FACTION_PENALTY).forEach(([faction, change]) => {
        caps.modifyFactionRep(faction, change, 'passenger_kidnapped');
      });
      caps.modifyKarma(KIDNAP_KARMA_PENALTY, 'passenger_kidnapped');

      kidnapKarma = state.player.karma - karmaBefore;
      kidnapFactionRep = Object.fromEntries(
        Object.entries(factionsBefore)
          .map(([faction, before]) => [
            faction,
            state.player.factions[
              /** @type {keyof typeof factionsBefore} */ (faction)
            ] - before,
          ])
          .filter(([, change]) => change !== 0)
      );
    }

    if (costs.passengerSatisfaction) {
      caps.modifyAllPassengerSatisfaction(-costs.passengerSatisfaction);
    }

    return {
      creditsPaid,
      fineAddedToDebt,
      failedJobs,
      cargoUnitsLost,
      resourcesTaken: shownTaken(resourcesTaken),
      kidnapKarma,
      kidnapFactionRep,
    };
  }

  /**
   * Returns what `costs` would take from this player if applied, so a choice
   * can show that rather than its full price. Rounded as apply reports it.
   *
   * @param {Partial<Record<import('@game/utils/taken-costs.js').TakenResource, number>>} costs
   */
  previewTaken(costs) {
    const taken = takenCosts(costs, this.resourcesHeld(this.playerAndShip()));
    return { ...shownTaken(taken), credits: taken.credits };
  }

  /**
   * Returns how many units of a salvage reward would fit once the outcome's
   * days pass. A job whose deadline goes by in them fails before the reward is
   * stowed, freeing the space its cargo and passengers took.
   *
   * @param {number} qty
   * @param {number} days
   * @returns {number}
   */
  previewSalvageFit(qty, days) {
    const { expired } = partitionExpiredMissions(
      this.capabilities.getActiveMissions(),
      this.capabilities.getPlayer().daysElapsed + days
    );
    const expiredIds = new Set(expired.map((job) => job.id));
    const freed = holdUsed(
      this.capabilities
        .getShip()
        .cargo.filter((stack) => expiredIds.has(stack.missionId ?? '')),
      expired
    );
    return fittedQty(qty, this.capabilities.getCargoRemaining() + freed);
  }

  /** @returns {PlayerAndShip} */
  playerAndShip() {
    return {
      player: this.capabilities.getPlayer(),
      ship: this.capabilities.getShip(),
    };
  }

  /**
   * @param {PlayerAndShip} state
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
   * @param {PlayerAndShip} state
   * @param {import('@game/state/game-state').SalvageReward[]} rewardCargo
   * @param {string[]} salvageMessages - Receives player-facing notes
   * @returns {CargoStack[]}
   */
  mergeSalvage(state, rewardCargo, salvageMessages) {
    const cargo = [...state.ship.cargo];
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
 * @param {number} qty
 * @param {number} availableSpace - Free hold space, which may be negative
 * @returns {number}
 */
function fittedQty(qty, availableSpace) {
  return Math.max(0, Math.min(qty, availableSpace));
}
