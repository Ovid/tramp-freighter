/**
 * @fileoverview Loses the ship: writes the record that the loss screen shows,
 * and in normal mode applies the rescue. Whether a jump or an encounter loses
 * it is decided by their managers, and deleting a hard-mode save is the
 * coordinator's job.
 */

import { REPAIR_CONFIG, SHIP_LOSS_CONFIG } from '@game/constants/ship.js';
import { ALL_NPCS } from '@game/data/npc-data.js';
import { EVENT_NAMES } from '@game/event-names.js';

import { BaseManager } from './base-manager.js';
import { paidSinceCheckpoint } from './debt.js';

/**
 * @typedef {import('@game/state/game-state').ShipLoss} ShipLoss
 * @typedef {import('@game/state/game-state').RescueBill} RescueBill
 *
 * @typedef {Object} ShipLossCapabilities
 *
 * @property {() => {shipLoss: ShipLoss|null}} getOwnState
 * @property {() => import('@game/state/game-state').GameMode} getGameMode
 * @property {() => import('@game/state/game-state').PlayerState} getPlayer
 * @property {() => import('@game/state/game-state').ShipState} getShip
 * @property {() => import('@game/state/game-state').MissionState} getMissions
 * @property {() => import('@game/state/game-state').GameState['npcs']} getNpcs
 * @property {import('@game/state/managers/mission.js').MissionManager['failAllForLoss']} failAllForLoss
 * @property {(cargo: import('@game/state/game-state').CargoStack[]) => void} updateCargo
 * @property {function(): void} clearHiddenCargo
 * @property {function(number): void} advanceTime
 *   Holds the time checks until the next passage of time or jump arrival
 * @property {function(): void} lockPrices
 *   Fixes the station's prices at the current day's
 * @property {function(): number} addTow
 * @property {function(number, number, number): void} updateShipCondition
 * @property {function(): void} closeEncounter
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 *
 * What the player has and owes at one moment
 * @typedef {{credits: number, debt: number, finance: import('@game/state/game-state').PlayerState['finance'], lenders: string[]}} Accounts
 *
 * The same before the step that may lose the ship
 * @typedef {Accounts & {cargo: RescueBill['cargo'], noticeIds: string[]}} LossStep
 */

/** @extends {BaseManager<ShipLossCapabilities>} */
export class ShipLossManager extends BaseManager {
  /**
   * Call before a jump's or an encounter choice's costs, which can take cargo
   * and money, fail jobs, and bring a check-in that the loss screen must still
   * list.
   *
   * @returns {LossStep}
   */
  beginStep() {
    const { cargo, hiddenCargo } = this.capabilities.getShip();
    /** @type {Map<string, number>} */
    const units = new Map();
    for (const { good, qty, missionId } of [...cargo, ...hiddenCargo]) {
      if (!missionId) units.set(good, (units.get(good) ?? 0) + qty);
    }
    return {
      cargo: [...units].map(([good, qty]) => ({ good, qty })),
      noticeIds: this.capabilities
        .getMissions()
        .pendingFailureNotices.map(({ id }) => id),
      ...this.#accounts(),
    };
  }

  /**
   * Records the loss, and in normal mode rescues the player.
   *
   * @param {Pick<ShipLoss, 'system' | 'cause'>} lost
   * @param {LossStep} step
   * @returns {ShipLoss}
   */
  loseShip({ system, cause }, step) {
    const mode = this.capabilities.getGameMode();
    const { currentSystem, daysElapsed } = this.capabilities.getPlayer();
    const loss = {
      mode,
      system,
      cause,
      systemId: currentSystem,
      day: daysElapsed,
      rescue: mode === 'hard' ? null : this.#rescue(step, cause),
    };
    // Parts of it are read-only views, which would make later writes throw
    /** @type {ShipLoss} */
    const plain = JSON.parse(JSON.stringify(loss));
    this.#write(plain);
    return plain;
  }

  /**
   * Ends the loss screen after a rescue. A dead captain has nothing to go on
   * with.
   *
   * @returns {{success: boolean}}
   */
  acknowledge() {
    if (!this.capabilities.getOwnState().shipLoss?.rescue) {
      return { success: false };
    }
    this.#write(null);
    return { success: true };
  }

  /** @param {ShipLoss|null} loss */
  #write(loss) {
    this.capabilities.getOwnState().shipLoss = loss;
    this.capabilities.emit(EVENT_NAMES.SHIP_LOSS_CHANGED, loss);
    this.capabilities.markDirty();
  }

  /**
   * @param {LossStep} step
   * @param {ShipLoss['cause']} cause
   * @returns {RescueBill}
   */
  #rescue(step, cause) {
    const caps = this.capabilities;
    // Before the days pass, or a job would also be charged as expired
    const failedJobs = caps.failAllForLoss(step.noticeIds);
    caps.updateCargo([]);
    caps.clearHiddenCargo();
    const days = this.#passDays(step, cause);
    // The hold is empty, so new prices can't make a round trip pay
    caps.lockPrices();
    // After them, so no interest or check-in applies to the tow
    const stake = caps.addTow();
    const raised = this.#raiseSystems();
    caps.closeEncounter();
    const { debt, finance } = caps.getPlayer();
    return {
      cargo: step.cargo,
      failedJobs,
      ...days,
      tow: SHIP_LOSS_CONFIG.TOW_COST,
      stake,
      debt,
      heatBefore: step.finance.heat,
      heatAfter: finance.heat,
      raised,
    };
  }

  /**
   * Lets the rescue's days pass, and says what they and the step brought.
   *
   * @param {LossStep} step
   * @param {ShipLoss['cause']} cause
   */
  #passDays(step, cause) {
    const caps = this.capabilities;
    const lost = this.#accounts();
    caps.advanceTime(
      caps.getPlayer().daysElapsed + SHIP_LOSS_CONFIG.RESCUE_DAYS
    );
    const rescued = this.#accounts();

    // Days pass on a jump, but not in an encounter, whose fine is the only
    // thing that adds to the debt
    const added = lost.debt - step.debt;
    const fine = cause === 'jump' ? 0 : added;
    const checkIns = [checkIn(step, lost), checkIn(lost, rescued)];
    return {
      days: SHIP_LOSS_CONFIG.RESCUE_DAYS,
      credits: Math.max(0, step.credits - rescued.credits),
      fine,
      interest: rescued.debt - step.debt - fine,
      missedCheckIn: checkIns.some(({ missed }) => missed),
      favorLapsed: checkIns.some(({ lapsed }) => lapsed),
      favorOffered:
        checkIns.some(({ held }) => held) &&
        Boolean(rescued.finance.pendingFavor),
      defaultedLoans: step.lenders.filter(
        (id) => !rescued.lenders.includes(id)
      ),
    };
  }

  /** @returns {Accounts} */
  #accounts() {
    const { credits, debt, finance } = this.capabilities.getPlayer();
    return {
      credits,
      debt,
      finance: { ...finance },
      lenders: this.#lenders(),
    };
  }

  /** @returns {string[]} The NPCs the player owes a loan */
  #lenders() {
    const npcs = this.capabilities.getNpcs();
    return ALL_NPCS.map(({ id }) => id).filter((id) => npcs[id]?.loanAmount);
  }

  #raiseSystems() {
    const { RESCUED_CONDITION } = SHIP_LOSS_CONFIG;
    const { hull, engine, lifeSupport } = this.capabilities.getShip();
    const condition = { hull, engine, lifeSupport };
    /** @param {number} value */
    const raise = (value) => Math.max(value, RESCUED_CONDITION);
    this.capabilities.updateShipCondition(
      raise(hull),
      raise(engine),
      raise(lifeSupport)
    );
    return REPAIR_CONFIG.SYSTEMS.filter(
      (id) => condition[id] < RESCUED_CONDITION
    );
  }
}

/**
 * What a check-in with Cole between two moments did, if one was held.
 *
 * @param {Accounts} before
 * @param {Accounts} after
 */
function checkIn({ debt, finance }, after) {
  // With no debt the date moves on every day, with no check-in held
  const held =
    debt > 0 && after.finance.nextCheckpoint !== finance.nextCheckpoint;
  return {
    held,
    missed: held && !paidSinceCheckpoint(finance),
    lapsed: held && Boolean(finance.pendingFavor),
  };
}
