/**
 * @fileoverview Decides when the game is saved, and turns a stored save into a
 * playable state or a refusal. localStorage itself is reached through
 * ../save-load.js.
 */

import { SAVE_FAILED_NOTICE_COOLDOWN_MS } from '@game/constants/game.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { MARK_DIRTY_DEBOUNCE_MS } from '@game/save-format.js';
import {
  discardRejectedSave,
  hasSavedGame as checkSavedGame,
  keepRejectedSave,
  loadGame as loadGameFromStorage,
  readRejectedSave,
  saveGame as saveGameToStorage,
} from '@game/state/save-load.js';
import {
  findUnreadableSave,
  SAVE_CORRUPTED,
  SAVE_UNREADABLE,
} from '@game/state/save-migrations.js';
import { inCooldown, now } from '@game/utils/clock.js';

import { BaseManager } from './base-manager.js';

/**
 * @typedef {Object} SaveLoadManagerCapabilities
 *
 * @property {() => import('@game/state/game-state').GameState | null} getState
 *   Returns: readOnlyView of the whole state (read-only-view.js); the save
 *   is the whole state
 * @property {(rawState: import('@game/state/game-state').RawSave) => {success: true, state: import('@game/state/game-state').GameState, repairs: import('@game/state/game-state').LoadRepair[]} | {success: false, reason: string}} restoreState
 *   Delegates to coordinator
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/**
 * SaveLoadManager - Handles game state persistence and loading
 *
 * Responsibilities:
 * - Save game state to localStorage, debounced through markDirty()
 * - Load game state from localStorage with validation
 * - Handle save/load errors gracefully
 * - Support version migration
 *
 * @extends {BaseManager<SaveLoadManagerCapabilities>}
 */
export class SaveLoadManager extends BaseManager {
  /** @param {SaveLoadManagerCapabilities} capabilities */
  constructor(capabilities) {
    super(capabilities);

    this._dirtyTimer = null;
    this._isDirty = false;
    this._saveFailedNoticeAt = -Infinity;
    // Why the last load was rejected, kept so the title screen can tell the
    // player before anything is written over the unreadable save.
    this._loadError = null;
    /** @type {import('@game/state/game-state').LoadErrorKind|null} */
    this._loadErrorKind = null;
    /** @type {import('@game/state/game-state').LoadRepair[]} */
    this._loadRepairs = [];
    // Set once another tab writes the save; this tab must not write over it
    this._suspended = false;
  }

  /**
   * Stop all writes for the rest of this page's life, dropping any pending
   * one: another tab has written the save, and it now holds the newer game.
   */
  suspendSaves() {
    if (this._suspended) return;
    this._suspended = true;
    if (this._dirtyTimer) {
      clearTimeout(this._dirtyTimer);
      this._dirtyTimer = null;
    }
    this._isDirty = false;
    this._announceSuspended();
  }

  /** @private */
  _announceSuspended() {
    this.capabilities.emit(EVENT_NAMES.SAVES_SUSPENDED, true);
  }

  /**
   * @returns {string|null} Reason the last load rejected an existing save, or
   *   null if it succeeded, found no save, or a save has since been written
   */
  getLoadError() {
    return this._loadError;
  }

  /**
   * @returns {import('@game/state/game-state').LoadErrorKind|null} The kind
   *   of failure behind getLoadError, null whenever that is null
   */
  getLoadErrorKind() {
    return this._loadErrorKind;
  }

  /**
   * @returns {string|null} The last save a load refused, exactly as stored,
   *   or null. Kept after a new game is written, until the player discards
   *   it, so it can still be fetched.
   */
  getRejectedSave() {
    return readRejectedSave();
  }

  discardRejectedSave() {
    discardRejectedSave();
  }

  /**
   * @returns {import('@game/state/game-state').LoadRepair[]} What the last
   *   load dropped or reset in the save, empty once the player has left the
   *   title screen. A save written meanwhile does not clear it: the player
   *   has not seen the notice yet.
   */
  getLoadRepairs() {
    return this._loadRepairs;
  }

  /** The player has left the title screen, so the notice is no longer due */
  clearLoadRepairs() {
    this._loadRepairs = [];
  }

  /**
   * Mark state as dirty and schedule a debounced save.
   * Resets the timer on each call — saves 500ms after the last mutation.
   */
  markDirty() {
    if (this._suspended) {
      // The first announcement can fire while the page boots, before the UI
      // subscribes; repeating it here shows the player the change was not saved
      this._announceSuspended();
      return;
    }
    this._isDirty = true;

    if (this._dirtyTimer) {
      clearTimeout(this._dirtyTimer);
    }

    this._dirtyTimer = setTimeout(() => {
      this._dirtyTimer = null;
      this._isDirty = false;
      this._forceSave();
    }, MARK_DIRTY_DEBOUNCE_MS);
  }

  /**
   * Immediately save if dirty. Used for browser unload.
   * Cancels any pending debounced save.
   */
  flushSave() {
    if (!this._isDirty) return;

    if (this._dirtyTimer) {
      clearTimeout(this._dirtyTimer);
      this._dirtyTimer = null;
    }

    this._isDirty = false;
    this._forceSave();
  }

  /**
   * Write now and report the result. Shared by the debounced path and
   * saveGame so there is one write routine.
   * @private
   * @returns {boolean} True if the write succeeded
   */
  _forceSave() {
    if (this._suspended) return false;
    const fullState = this.capabilities.getState();
    if (!fullState) {
      return false;
    }

    const result = saveGameToStorage(fullState);
    if (result.success) {
      this._loadError = null;
      this._loadErrorKind = null;
      return true;
    }

    // Still unsaved: flushSave on page close gets one more try
    this._isDirty = true;
    this.error('Save failed — game progress may be lost', result.error);
    const at = now();
    if (
      !inCooldown(this._saveFailedNoticeAt, at, SAVE_FAILED_NOTICE_COOLDOWN_MS)
    ) {
      this._saveFailedNoticeAt = at;
      this.capabilities.emit(EVENT_NAMES.SAVE_FAILED);
    }
    return false;
  }

  /**
   * Write the current state now, replacing any pending debounced write.
   * Managers should call markDirty() instead; this is for callers that
   * need the write to have happened before they continue.
   *
   * @returns {boolean} True if the write succeeded, false if it failed
   */
  saveGame() {
    if (this._dirtyTimer) {
      clearTimeout(this._dirtyTimer);
      this._dirtyTimer = null;
    }
    this._isDirty = false;
    return this._forceSave();
  }

  /**
   * Load game state from localStorage
   *
   * Delegates to GameCoordinator.restoreState() for version checking,
   * migrations, validation, defaults, state assignment, and event emission.
   *
   * @returns {import("@game/state/game-state").GameState|null} Loaded and validated game state, or null if load failed
   */
  loadGame() {
    try {
      this._loadError = null;
      this._loadErrorKind = null;
      this._loadRepairs = [];
      const loadedState = loadGameFromStorage();

      if (!loadedState) {
        if (checkSavedGame()) this._failLoad(SAVE_CORRUPTED, 'corrupted');
        else this._failLoad(null, null);
        return null;
      }

      // Asked before restoring, which migrates the save in place
      const unreadable = findUnreadableSave(loadedState);
      const result = this.capabilities.restoreState(loadedState);

      if (result.success) {
        this._loadRepairs = result.repairs;
        return result.state;
      }

      this.error('Saved game rejected:', result.reason);
      if (unreadable === null) this._failLoad(result.reason, 'invalid');
      else if (unreadable === SAVE_CORRUPTED) {
        this._failLoad(result.reason, 'corrupted');
      } else this._failLoad(result.reason, 'incompatible');
      return null;
    } catch (error) {
      this.error('Failed to load game:', error);
      // The raw engine error goes to the log above, not into the reason
      this._failLoad(SAVE_UNREADABLE, 'unreadable');
      return null;
    }
  }

  /**
   * @private
   * @param {string|null} message - Why, in English for the log; null when
   *   there was no save to load
   * @param {import('@game/state/game-state').LoadErrorKind|null} kind - The
   *   same failure as an id the title screen words; null with message
   */
  _failLoad(message, kind) {
    // Copied before anything can write over it; null means there was no save
    if (message !== null) keepRejectedSave();
    this._loadError = message;
    this._loadErrorKind = kind;
    this.capabilities.emit(EVENT_NAMES.LOAD_FAILED, { message });
  }

  /**
   * Check if saved game exists
   *
   * @returns {boolean} True if save data exists in localStorage
   */
  hasSavedGame() {
    return checkSavedGame();
  }
}
