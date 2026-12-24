/**
 * @fileoverview Catches the errors that reach neither a try/catch nor a React
 * error boundary: throws in animation frames, click handlers, and unawaited
 * promises. Component crashes belong to ErrorBoundary.
 */

/**
 * Tells the player about each uncaught error, through the game's notice and its
 * cooldown. It doesn't log them, because the browser already does.
 *
 * @param {{reportUnexpectedError: () => void}} game
 * @param {EventTarget} win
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
