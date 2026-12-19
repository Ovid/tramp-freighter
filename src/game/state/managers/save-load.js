import { SAVE_FAILED_NOTICE_COOLDOWN_MS } from '@game/constants.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { MARK_DIRTY_DEBOUNCE_MS } from '@game/save-format.js';
import {
  hasSavedGame as checkSavedGame,
  loadGame as loadGameFromStorage,
  saveGame as saveGameToStorage,
} from '@game/state/save-load.js';
import {
  SAVE_CORRUPTED,
  SAVE_UNREADABLE,
} from '@game/state/state-validators.js';
import { inCooldown, now } from '@game/utils/clock.js';
import { t } from '@i18n/index.js';

import { BaseManager } from './base-manager.js';

/**
 * SaveLoadManager - Handles game state persistence and loading
 *
 * Responsibilities:
 * - Save game state to localStorage, debounced through markDirty()
 * - Load game state from localStorage with validation
 * - Handle save/load errors gracefully
 * - Support version migration
 *
 * @extends {BaseManager<import('@game/state/capabilities.js').SaveLoadManagerCapabilities>}
 */
export class SaveLoadManager extends BaseManager {
  /** @param {import('@game/state/capabilities.js').SaveLoadManagerCapabilities} capabilities */
  constructor(capabilities) {
    super(capabilities);

    this._dirtyTimer = null;
    this._isDirty = false;
    this._saveFailedNoticeAt = -Infinity;
    // Why the last load was rejected, kept so the title screen can tell the
    // player before anything is written over the unreadable save.
    this._loadError = null;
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
    this.capabilities.emit(EVENT_NAMES.SAVES_SUSPENDED, {
      message: t('game.save.suspended'),
    });
  }

  /**
   * @returns {string|null} Reason the last load rejected an existing save, or
   *   null if it succeeded, found no save, or a save has since been written
   */
  getLoadError() {
    return this._loadError;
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
      this.capabilities.emit(EVENT_NAMES.SAVE_FAILED, {
        message: t('game.save.failed'),
      });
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
      this._loadRepairs = [];
      const loadedState = loadGameFromStorage();

      if (!loadedState) {
        this._failLoad(checkSavedGame() ? SAVE_CORRUPTED : null);
        return null;
      }

      const result = this.capabilities.restoreState(loadedState);

      if (result.success) {
        this._loadRepairs = result.repairs;
        return result.state;
      }

      this.error('Saved game rejected:', result.reason);
      this._failLoad(result.reason);
      return null;
    } catch (error) {
      this.error('Failed to load game:', error);
      // The raw engine error goes to the log above, not into the reason
      this._failLoad(SAVE_UNREADABLE);
      return null;
    }
  }

  /**
   * @private
   * @param {string|null} message - Why, in English for the log; null when
   *   there was no save to load
   */
  _failLoad(message) {
    this._loadError = message;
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
