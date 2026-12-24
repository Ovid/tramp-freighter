/**
 * @fileoverview Owns the player's credits and lifetime statistics, and hands
 * out read-only views of the state.
 */

import { EVENT_NAMES } from '@game/event-names.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} StateManagerCapabilities
 *
 * @property {function(number): void} setPlayerCredits
 * @property {() => import('@game/state/game-state').PlayerState} getPlayer
 *   Returns: readOnlyView of state.player
 * @property {() => import('@game/state/game-state').ShipState} getShip
 *   Returns: readOnlyView of state.ship
 * @property {() => {stats: import('@game/state/game-state').Stats}} getOwnState
 *   Returns: { stats: state.stats }, which updateStats writes through
 * @property {() => import('@game/state/game-state').GameState | null} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js); it backs
 *   the facade's getState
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

/**
 * StateManager - the player's credits and lifetime stats, plus read-only
 * views of the whole state, the player and the ship.
 *
 * @extends {BaseManager<StateManagerCapabilities>}
 */
export class StateManager extends BaseManager {
  // ========================================================================
  // STATE QUERIES
  // ========================================================================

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

  // ========================================================================
  // STATE MUTATIONS
  // ========================================================================

  /**
   * Update player credits, emit the event and mark the save dirty
   * @param {number} newCredits - New credit amount
   */
  updateCredits(newCredits) {
    this.capabilities.setPlayerCredits(newCredits);
    this.capabilities.emit(EVENT_NAMES.CREDITS_CHANGED, newCredits);
    this.capabilities.markDirty();
  }

  /**
   * Lifetime stats with the counts the stats screen shows beside them.
   * Absent fields read as zero, so older saves show a full table.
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
   * Add to a lifetime stat counter. Older saves without stats are left alone.
   * @param {keyof import('@game/state/game-state').Stats} key - Stat name
   * @param {number} delta - Amount to add
   */
  updateStats(key, delta) {
    const stats = this.capabilities.getOwnState().stats;
    if (stats) {
      stats[key] = (stats[key] || 0) + delta;
      this.capabilities.markDirty();
    }
  }

  // ========================================================================
  // DIRECT SETTERS (DEV MODE)
  // ========================================================================

  /**
   * Set credits directly (dev mode only)
   * @param {number} amount - New credit amount
   */
  setCredits(amount) {
    this.updateCredits(amount);
  }
}
