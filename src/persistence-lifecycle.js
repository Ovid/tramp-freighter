import { SAVE_KEY } from '@game/constants.js';

/**
 * Wire the browser's page lifecycle to the save.
 *
 * Mobile browsers often skip beforeunload, so the pending save is flushed on
 * pagehide and whenever the page is hidden (a backgrounded tab may be killed
 * without any further event).
 *
 * The storage event fires only in other tabs, so one arriving for the save
 * means another tab now owns it; writing on would overwrite its progress.
 *
 * @param {{flushSave: () => void, suspendSaves: () => void}} game
 * @param {Window} win
 * @returns {() => void} Removes the listeners
 */
export function registerPersistenceLifecycle(game, win) {
  const flush = () => game.flushSave();
  const flushWhenHidden = () => {
    if (win.document.visibilityState === 'hidden') flush();
  };
  const suspendIfSaveChanged = (event) => {
    // clear() reports a null key
    if (event.key === SAVE_KEY || event.key === null) game.suspendSaves();
  };

  win.addEventListener('pagehide', flush);
  win.document.addEventListener('visibilitychange', flushWhenHidden);
  win.addEventListener('storage', suspendIfSaveChanged);

  return () => {
    win.removeEventListener('pagehide', flush);
    win.document.removeEventListener('visibilitychange', flushWhenHidden);
    win.removeEventListener('storage', suspendIfSaveChanged);
  };
}
