/**
 * @fileoverview The entry point: creates the GameCoordinator, loads or starts
 * a game, and renders the app inside its providers, or the boot failure
 * screen.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';
import { BootFailure } from './components/BootFailure.jsx';
import { GameProvider } from './context/GameContext';
import { NotificationProvider } from './context/NotificationContext';
import { registerErrorReporting } from './error-reporting';
import { STAR_DATA } from './game/data/star-data';
import { WORMHOLE_DATA } from './game/data/wormhole-data';
import { GameCoordinator } from './game/state/game-coordinator';
import { devLog } from './game/utils/dev-logger';
import { initDevMode } from './game/utils/dev-mode.js';
import { initLocale } from './i18n/index.js';
import { registerPersistenceLifecycle } from './persistence-lifecycle';

import '@css/base.css';

import './components/first-click.js';

/**
 * The saved game, or a new one if there is no save or it can't be loaded.
 *
 * @returns {GameCoordinator}
 * @throws {Error} If initialization fails
 */
function initializeGame() {
  const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

  const loaded = game.loadGame();

  if (loaded) {
    devLog('Game loaded from save');
  } else {
    game.initNewGame();
    devLog('New game initialized');
  }

  if (typeof window !== 'undefined') {
    registerPersistenceLifecycle(game, window);
    registerErrorReporting(game, window);
  }

  return game;
}

/** @param {unknown} error - The value initialization threw */
function renderErrorUI(error) {
  console.error('Failed to initialize game:', error);

  ReactDOM.createRoot(
    /** @type {HTMLElement} */ (document.getElementById('root'))
  ).render(<BootFailure error={error} />);
}

async function initializeApp() {
  // Both before rendering: App gets the dev flag once, as a prop, and the first
  // screen, the failure screen included, is in the player's language
  const [isDevMode] = await Promise.all([initDevMode(), initLocale()]);

  let game;
  try {
    game = initializeGame();
  } catch (error) {
    // renderErrorUI logs it; rethrowing would print it again as an
    // unhandled rejection
    renderErrorUI(error);
    return;
  }

  ReactDOM.createRoot(
    /** @type {HTMLElement} */ (document.getElementById('root'))
  ).render(
    <React.StrictMode>
      <GameProvider game={game}>
        <NotificationProvider>
          <App devMode={isDevMode} />
        </NotificationProvider>
      </GameProvider>
    </React.StrictMode>
  );
}

initializeApp();
