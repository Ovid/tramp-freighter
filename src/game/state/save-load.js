/**
 * @fileoverview Reads and writes the save in localStorage. A write leaves out
 * any open conversation and stamps the time. A read does no checking or
 * migrating: GameCoordinator.restoreState does both.
 */

import { REJECTED_SAVE_KEY, SAVE_KEY } from '@game/save-format.js';
import { now } from '@game/utils/clock.js';
import { devLog } from '@game/utils/dev-logger.js';

/**
 * Writes `state` to localStorage at once, stamping meta.timestamp on the
 * written copy only. Managers call markDirty() instead, which debounces.
 *
 * @param {import('@game/state/game-state').GameState|null} state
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
 * Returns the stored save parsed, but not validated or migrated, or null when
 * there is none or it can't be read.
 *
 * @returns {import("@game/state/game-state").RawSave|null}
 */
export function loadGame() {
  try {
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
 * Returns whether a save is stored, even one loadGame can't parse, or false if
 * storage can't be read.
 *
 * @returns {boolean}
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

/** Never throws: a failed delete is logged. */
export function deleteSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch (error) {
    console.error('Failed to delete the save:', error);
  }
}

/**
 * Copies the save, exactly as stored, to the rejected-save key. A failed copy
 * (storage full) is logged, not thrown, so the load error is still reported,
 * and deletes any older copy.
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

/** Never throws: a failed delete is logged. */
export function discardRejectedSave() {
  try {
    localStorage.removeItem(REJECTED_SAVE_KEY);
  } catch (error) {
    console.error('Failed to discard the rejected save:', error);
  }
}
