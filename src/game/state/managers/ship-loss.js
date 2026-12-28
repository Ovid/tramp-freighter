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
 * @property {function(): number} addTow
 * @property {function(number, number, number): void} updateShipCondition
 * @property {function(): void} closeEncounter
 * @property {function(): void} markDirty
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 *
 * What the player had before the step that may lose the ship
 * @typedef {{cargo: RescueBill['cargo'], noticeIds: string[], heat: number}} LossStep
 */

/** @extends {BaseManager<ShipLossCapabilities>} */
export class ShipLossManager extends BaseManager {
  /**
   * Call before a jump's or an encounter choice's costs, which can take cargo
   * and fail jobs that the loss screen must still list.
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
      heat: this.capabilities.getPlayer().finance.heat,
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
      rescue: mode === 'hard' ? null : this.#rescue(step),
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
   * @returns {RescueBill}
   */
  #rescue(step) {
    const caps = this.capabilities;
    // Before the days pass, or a job would also be charged as expired
    const failedJobs = caps.failAllForLoss(step.noticeIds);
    caps.updateCargo([]);
    caps.clearHiddenCargo();
    const days = this.#passDays();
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
      heatBefore: step.heat,
      heatAfter: finance.heat,
      raised,
    };
  }

  /** Lets the rescue's days pass, and says what they brought. */
  #passDays() {
    const caps = this.capabilities;
    const { debt, daysElapsed } = caps.getPlayer();
    const before = { ...caps.getPlayer().finance };
    const lenders = this.#lenders();

    caps.advanceTime(daysElapsed + SHIP_LOSS_CONFIG.RESCUE_DAYS);

    const player = caps.getPlayer();
    const { nextCheckpoint, pendingFavor } = player.finance;
    // With no debt the date moves on every day, with no check-in held
    const checkedIn = debt > 0 && nextCheckpoint !== before.nextCheckpoint;
    const owing = this.#lenders();
    return {
      days: SHIP_LOSS_CONFIG.RESCUE_DAYS,
      interest: player.debt - debt,
      missedCheckIn:
        checkedIn && before.totalRepaid <= before.lastCheckpointRepaid,
      favorLapsed: checkedIn && Boolean(before.pendingFavor),
      favorOffered: checkedIn && Boolean(pendingFavor),
      defaultedLoans: lenders.filter((id) => !owing.includes(id)),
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
