/**
 * @fileoverview Reads and writes the save in localStorage. A write leaves out
 * any open conversation and stamps the time. A read does no checking or
 * migrating: GameCoordinator.restoreState does both.
 */

import { REJECTED_SAVE_KEY, SAVE_KEY } from '@game/save-format.js';
import { now } from '@game/utils/clock.js';
import { devLog } from '@game/utils/dev-logger.js';

/**
 * Write game state to localStorage now, stamping meta.timestamp.
 *
 * Does not mutate the input. Callers own scheduling: managers call
 * markDirty(), which debounces before writing through here.
 *
 * @param {import('@game/state/game-state').GameState|null} state - Complete game state to save
 * @returns {{success: true} | {success: false, error?: unknown}}
 */
export function saveGame(state) {
  if (!state) {
    console.error('Cannot save: no game state exists');
    return { success: false };
  }

  try {
    const timestamp = now();
    // A load always starts with no conversation open, so the dialogue is
    // never read back
    const { dialogue: _dialogue, ...persisted } = state;
    const stateToSave = {
      ...persisted,
      meta: {
        ...state.meta,
        timestamp,
      },
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(stateToSave));

    devLog('Game saved successfully');
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
}

/**
 * Load game state from localStorage
 *
 * Returns the raw loaded state without validation or migration.
 * Validation and migration should be handled by the caller.
 *
 * @returns {import("@game/state/game-state").RawSave|null} Parsed but unvalidated save, or null if no save exists or load fails
 */
export function loadGame() {
  try {
    // Retrieve save data from localStorage
    const saveData = localStorage.getItem(SAVE_KEY);

    if (!saveData) {
      devLog('No saved game found');
      return null;
    }

    const loadedState = JSON.parse(saveData);

    devLog('Game loaded successfully');

    return loadedState;
  } catch (error) {
    console.error('Failed to read saved game:', error);
    return null;
  }
}

/**
 * Check if saved game exists in localStorage
 *
 * @returns {boolean} True if save data exists
 */
export function hasSavedGame() {
  try {
    const saveData = localStorage.getItem(SAVE_KEY);
    return saveData !== null;
  } catch (error) {
    console.error('Failed to check for saved game:', error);
    return false;
  }
}

/**
 * Copy the save, exactly as stored, to the rejected-save key. A failed copy
 * (storage full) is logged, and the load error is still reported.
 */
export function keepRejectedSave() {
  try {
    const saveData = localStorage.getItem(SAVE_KEY);
    if (saveData !== null) localStorage.setItem(REJECTED_SAVE_KEY, saveData);
  } catch (error) {
    console.error('Failed to keep a copy of the rejected save:', error);
    // An older copy left there would be offered as this save
    try {
      localStorage.removeItem(REJECTED_SAVE_KEY);
    } catch (removeError) {
      console.error('Failed to drop the older rejected save:', removeError);
    }
  }
}

/**
 * @returns {string|null} The last save the game refused, as stored, or null
 */
export function readRejectedSave() {
  try {
    return localStorage.getItem(REJECTED_SAVE_KEY);
  } catch (error) {
    console.error('Failed to read the rejected save:', error);
    return null;
  }
}

/** Delete the kept copy of a refused save, once the player no longer wants it */
export function discardRejectedSave() {
  try {
    localStorage.removeItem(REJECTED_SAVE_KEY);
  } catch (error) {
    console.error('Failed to discard the rejected save:', error);
  }
}
