import { EVENT_NAMES } from '@game/event-names.js';
import { MARK_DIRTY_DEBOUNCE_MS } from '@game/save-format.js';
import {
  hasSavedGame as checkSavedGame,
  loadGame as loadGameFromStorage,
  saveGame as saveGameToStorage,
} from '@game/state/save-load.js';

import { BaseManager } from './base-manager.js';

const SAVES_SUSPENDED_MESSAGE =
  'The save was changed in another tab, so this tab has stopped saving. Reload to continue here.';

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

    // Time of the last successful write, for diagnostics
    this.lastSaveTime = 0;
    this._dirtyTimer = null;
    this._isDirty = false;
    // Why the last load was rejected, kept so the title screen can tell the
    // player before anything is written over the unreadable save.
    this._loadError = null;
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
      message: SAVES_SUSPENDED_MESSAGE,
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
      this.lastSaveTime = result.newLastSaveTime;
      this._loadError = null;
      return true;
    }

    // Still unsaved: flushSave on page close gets one more try
    this._isDirty = true;
    this.error('Save failed — game progress may be lost', result.error);
    this.capabilities.emit(EVENT_NAMES.SAVE_FAILED, {
      message: 'Save failed — game progress may be lost',
    });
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
      const loadedState = loadGameFromStorage();

      if (!loadedState) {
        this._failLoad(
          checkSavedGame()
            ? 'Save data is corrupted and could not be read'
            : null
        );
        return null;
      }

      const result = this.capabilities.restoreState(loadedState);

      if (result.success) {
        return result.state;
      }

      this.error('Saved game rejected:', result.reason);
      this._failLoad(result.reason);
      return null;
    } catch (error) {
      this.error('Failed to load game:', error);
      // The player sees this text, not the raw engine error
      this._failLoad('Save data could not be loaded');
      return null;
    }
  }

  /**
   * @private
   * @param {string|null} message - null when there was no save to load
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

  /**
   * Get last save time for debouncing
   *
   * @returns {number} Timestamp of last save
   */
  getLastSaveTime() {
    return this.lastSaveTime;
  }

  /**
   * Set last save time (for testing purposes)
   *
   * @param {number} timestamp - New last save time
   */
  setLastSaveTime(timestamp) {
    this.lastSaveTime = timestamp;
  }
}
