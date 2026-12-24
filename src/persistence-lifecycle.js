/**
 * @fileoverview Ties saving to the page's life: hiding, closing, and another
 * tab taking over the save. When to save during play is SaveLoadManager's job.
 */

import { SAVE_KEY } from '@game/save-format.js';

/**
 * Flushes the pending save on pagehide and whenever the page is hidden, because
 * mobile browsers often skip beforeunload and may kill a backgrounded tab
 * without any further event.
 *
 * Suspends saves once another tab writes the save, because writing on would
 * overwrite its progress. The storage event fires only in other tabs, so one
 * arriving for the save is always another tab's.
 *
 * @param {{flushSave: () => void, suspendSaves: () => void}} game
 * @param {Window} win
 * @returns {() => void} Removes the listeners
 */
export function registerPersistenceLifecycle(game, win) {
  // What the save held as this page left; a page restored from the
  // back/forward cache never received the storage events sent while away
  /** @type {string|null|undefined} */
  let saveAtHide;
  const readSave = () => {
    try {
      return win.localStorage.getItem(SAVE_KEY);
    } catch {
      // Unreadable storage cannot show another tab's write; the saves
      // themselves report the failure
      return undefined;
    }
  };
  const flushAndRemember = () => {
    game.flushSave();
    saveAtHide = readSave();
  };
  /** @param {PageTransitionEvent} event */
  const suspendIfChangedWhileCached = (event) => {
    if (event.persisted && readSave() !== saveAtHide) game.suspendSaves();
  };
  const flush = () => game.flushSave();
  const flushWhenHidden = () => {
    if (win.document.visibilityState === 'hidden') flush();
  };
  /** @param {StorageEvent} event */
  const suspendIfSaveChanged = (event) => {
    // clear() reports a null key
    if (event.key === SAVE_KEY || event.key === null) game.suspendSaves();
  };

  win.addEventListener('pagehide', flushAndRemember);
  win.addEventListener('pageshow', suspendIfChangedWhileCached);
  win.document.addEventListener('visibilitychange', flushWhenHidden);
  win.addEventListener('storage', suspendIfSaveChanged);

  return () => {
    win.removeEventListener('pagehide', flushAndRemember);
    win.removeEventListener('pageshow', suspendIfChangedWhileCached);
    win.document.removeEventListener('visibilitychange', flushWhenHidden);
    win.removeEventListener('storage', suspendIfSaveChanged);
  };
}
