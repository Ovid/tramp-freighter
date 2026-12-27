/**
 * @fileoverview Owns the player's credits, name, and lifetime statistics, and
 * hands out read-only views of the state.
 */

import { EVENT_NAMES } from '@game/event-names.js';
import { readCaptainName } from '@game/utils/captain-name.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} StateManagerCapabilities
 *
 * @property {function(number): void} setPlayerCredits
 * @property {() => import('@game/state/game-state').PlayerState} getPlayer
 * @property {() => import('@game/state/game-state').ShipState} getShip
 * @property {() => {stats: import('@game/state/game-state').Stats, captainName: string}} getOwnState
 * @property {() => import('@game/state/game-state').GameState | null} getState
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 * @property {function(): void} markDirty
 */

/**
 * Events that change what getStatsSnapshot reads: jumps (jump count and
 * visited systems) and the day. Trade, charity and danger counters have no
 * event; the achievements modal cannot stay open across them, so it reads
 * them afresh when it next mounts.
 */
export const STATS_SNAPSHOT_EVENTS = Object.freeze([
  EVENT_NAMES.JUMP_COMPLETED,
  EVENT_NAMES.TIME_CHANGED,
]);

/** @extends {BaseManager<StateManagerCapabilities>} */
export class StateManager extends BaseManager {
  /**
   * Returns the whole game state as a read-only view (GameCoordinator.getState).
   * @returns {import('@game/state/game-state').GameState|null}
   */
  getState() {
    return this.capabilities.getState();
  }

  /**
   * Returns the player record as a read-only view.
   * @returns {import('@game/state/game-state').PlayerState}
   */
  getPlayer() {
    return this.capabilities.getPlayer();
  }

  /**
   * Returns the ship record as a read-only view.
   * @returns {import('@game/state/game-state').ShipState}
   */
  getShip() {
    return this.capabilities.getShip();
  }

  /**
   * Sets the player's credits and announces them.
   * @param {number} newCredits
   */
  updateCredits(newCredits) {
    this.capabilities.setPlayerCredits(newCredits);
    this.capabilities.emit(EVENT_NAMES.CREDITS_CHANGED, newCredits);
    this.capabilities.markDirty();
  }

  /**
   * Names the captain, or clears the name if `typed` is blank. Refuses a name
   * readCaptainName does, and keeps the one there was.
   * @param {string} typed
   */
  updateCaptainName(typed) {
    const checked = readCaptainName(typed);
    if (!checked.success) return checked;
    this.capabilities.getOwnState().captainName = checked.name;
    this.capabilities.emit(EVENT_NAMES.CAPTAIN_NAME_CHANGED, checked.name);
    this.capabilities.markDirty();
    return { success: /** @type {const} */ (true), reason: null };
  }

  /**
   * Returns the lifetime stats with the counts the stats screen shows beside
   * them. Absent fields read as zero.
   */
  getStatsSnapshot() {
    const state = this.getState();
    const stats = state?.stats;
    return {
      jumpsCompleted: stats?.jumpsCompleted ?? 0,
      creditsEarned: stats?.creditsEarned ?? 0,
      creditsWithheld: stats?.creditsWithheld ?? 0,
      cargoHauled: stats?.cargoHauled ?? 0,
      charitableActs: stats?.charitableActs ?? 0,
      daysElapsed: Math.round(state?.player?.daysElapsed ?? 0),
      visitedCount: (state?.world?.visitedSystems ?? []).length,
      dangerFlags:
        /** @type {Partial<import('@game/state/game-state').DangerFlags>} */ (
          state?.world?.dangerFlags ?? {}
        ),
    };
  }

  /**
   * Adds `delta` to a lifetime stat, or does nothing when the state has no
   * stats.
   * @param {keyof import('@game/state/game-state').Stats} key
   * @param {number} delta
   */
  updateStats(key, delta) {
    const stats = this.capabilities.getOwnState().stats;
    if (stats) {
      stats[key] = (stats[key] || 0) + delta;
      this.capabilities.markDirty();
    }
  }

  /**
   * For dev mode only.
   * @param {number} amount
   */
  setCredits(amount) {
    this.updateCredits(amount);
  }
}
