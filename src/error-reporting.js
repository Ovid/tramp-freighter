/**
 * @fileoverview Catches the errors that reach neither a try/catch nor a React
 * error boundary. Component crashes belong to ErrorBoundary.
 */

/**
 * Tell the player about errors that escape every local handler: throws in
 * animation frames, click handlers and unawaited promises reach neither a
 * try/catch nor a React error boundary.
 *
 * The browser already prints these to the console, so this only notifies,
 * through the game's notice and its cooldown.
 *
 * @param {{reportUnexpectedError: () => void}} game
 * @param {EventTarget} win - The window
 * @returns {() => void} Removes the listeners
 */
export function registerErrorReporting(game, win) {
  const notify = () => game.reportUnexpectedError();

  win.addEventListener('error', notify);
  win.addEventListener('unhandledrejection', notify);

  return () => {
    win.removeEventListener('error', notify);
    win.removeEventListener('unhandledrejection', notify);
  };
}
