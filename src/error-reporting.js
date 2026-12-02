import { EVENT_NAMES, UI_CONFIG } from '@game/constants.js';

const UNEXPECTED_ERROR_MESSAGE =
  'Something went wrong. If the game misbehaves, reload the page.';

/**
 * Tell the player about errors that escape every local handler: throws in
 * animation frames, click handlers and unawaited promises reach neither a
 * try/catch nor a React error boundary.
 *
 * The browser already prints these to the console, so this only notifies.
 *
 * @param {{emit: (eventName: string, data: unknown) => void}} game
 * @param {Window} win
 * @returns {() => void} Removes the listeners
 */
export function registerErrorReporting(game, win) {
  let lastNoticeAt = -Infinity;
  /** @param {Event} event - An ErrorEvent or PromiseRejectionEvent */
  const notify = (event) => {
    if (
      event.timeStamp - lastNoticeAt <
      UI_CONFIG.UNEXPECTED_ERROR_NOTICE_COOLDOWN_MS
    ) {
      return;
    }
    lastNoticeAt = event.timeStamp;
    game.emit(EVENT_NAMES.UNEXPECTED_ERROR, {
      message: UNEXPECTED_ERROR_MESSAGE,
    });
  };

  win.addEventListener('error', notify);
  win.addEventListener('unhandledrejection', notify);

  return () => {
    win.removeEventListener('error', notify);
    win.removeEventListener('unhandledrejection', notify);
  };
}
