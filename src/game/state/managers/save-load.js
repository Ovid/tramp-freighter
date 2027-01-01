/**
 * @fileoverview Decides when the game is saved, and turns a stored save into a
 * playable state or a refusal. localStorage itself is reached through
 * ../save-load.js.
 */

import { SAVE_FAILED_NOTICE_COOLDOWN_MS } from '@game/constants/game.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { MARK_DIRTY_DEBOUNCE_MS } from '@game/save-format.js';
import {
  deleteSave,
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
 * @property {(rawState: import('@game/state/game-state').RawSave) => {success: true, state: import('@game/state/game-state').GameState, repairs: import('@game/state/game-state').LoadRepair[]} | {success: false, reason: string}} restoreState
 *
 * @property {import('@game/state/managers/event-system.js').EmitFn} emit
 */

/** @extends {BaseManager<SaveLoadManagerCapabilities>} */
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
    // Separate from _suspended, which tells the player another tab has the save
    this._careerEnded = false;
    this._loading = false;
  }

  /**
   * Deletes the save, and stops writes until allowSaves, for a captain who
   * died. In a suspended tab the save is another tab's game, and stays.
   */
  endCareer() {
    this._dropPendingSave();
    this._careerEnded = true;
    if (!this._suspended) deleteSave();
  }

  /** Undoes endCareer's stop, not suspendSaves', for a game that replaces it. */
  allowSaves() {
    this._careerEnded = false;
  }

  /** @private */
  _dropPendingSave() {
    if (this._dirtyTimer) {
      clearTimeout(this._dirtyTimer);
      this._dirtyTimer = null;
    }
    this._isDirty = false;
  }

  /**
   * Stops all writes for the rest of this page's life, dropping any pending
   * one, and emits SAVES_SUSPENDED. For when another tab has written the save,
   * which then holds the newer game.
   */
  suspendSaves() {
    if (this._suspended) return;
    this._suspended = true;
    this._dropPendingSave();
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
   * Schedules a save MARK_DIRTY_DEBOUNCE_MS after the last call. Once saves are
   * suspended, announces that instead. Does nothing during a load: the title
   * screen loads the save, and a write there would stop another tab from
   * saving. What the load changed, such as a story it queued, is written once
   * the player continues, because resumeGame marks the game dirty.
   */
  markDirty() {
    if (this._suspended) {
      // The first announcement can fire while the page boots, before the UI
      // subscribes; repeating it here shows the player the change was not saved
      this._announceSuspended();
      return;
    }
    if (this._careerEnded || this._loading) return;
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
   * Writes any unsaved change at once, for when the page is about to close.
   */
  flushSave() {
    if (!this._isDirty) return;

    this._dropPendingSave();
    this._forceSave();
  }

  /**
   * Writes at once and returns whether it succeeded. A failed write leaves the
   * state dirty, and tells the player unless it did so within
   * SAVE_FAILED_NOTICE_COOLDOWN_MS.
   *
   * @private
   * @returns {boolean}
   */
  _forceSave() {
    if (this._suspended || this._careerEnded) return false;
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
   * Writes the current state at once, replacing any pending debounced write,
   * and returns whether it succeeded. For callers that need the write done
   * before they continue; managers call markDirty() instead.
   *
   * @returns {boolean}
   */
  saveGame() {
    this._dropPendingSave();
    return this._forceSave();
  }

  /**
   * Returns the stored save, restored as the current game, or null when there
   * is none or it can't be restored; getLoadError then says why. Emits
   * LOAD_FAILED whenever it returns null, even when there was no save.
   * Writes any unsaved change first, or the load would lose it. If that write
   * fails, the game being played is newer than the save, so it is returned as
   * it is.
   *
   * @returns {import("@game/state/game-state").GameState|null}
   */
  loadGame() {
    this.flushSave();
    // Only a failed write leaves it dirty
    if (this._isDirty) return this.capabilities.getState();
    this._loading = true;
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
        this.allowSaves();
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
      // The raw engine error goes to the log, not into the reason
      this._failLoad(SAVE_UNREADABLE, 'unreadable');
      return null;
    } finally {
      this._loading = false;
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
    // Copied before anything can write over it
    if (message !== null) keepRejectedSave();
    this._loadError = message;
    this._loadErrorKind = kind;
    this.capabilities.emit(EVENT_NAMES.LOAD_FAILED, { message });
  }

  /** @returns {boolean} True even for a save loadGame can't restore */
  hasSavedGame() {
    return checkSavedGame();
  }
}
