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

/**
 * Initialize GameCoordinator with either saved game or new game.
 *
 * React Migration Spec: Requirements 32.1, 32.2, 32.3, 32.4, 32.5
 *
 * @returns {GameCoordinator} Initialized game coordinator
 * @throws {Error} If initialization fails
 */
function initializeGame() {
  const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

  // Try to load saved game through the manager's canonical restore path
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

/**
 * Render error UI when initialization fails.
 *
 * React Migration Spec: Requirements 23.5, 32.5, 36.4
 *
 * @param {unknown} error - The value initialization threw
 */
function renderErrorUI(error) {
  console.error('Failed to initialize game:', error);

  ReactDOM.createRoot(
    /** @type {HTMLElement} */ (document.getElementById('root'))
  ).render(<BootFailure error={error} />);
}

/**
 * Initialize the application.
 * Detects dev mode and loads the player's language, then initializes
 * GameCoordinator, then renders the app.
 *
 * React Migration Spec: Requirements 45.1, 45.2, 45.3
 */
async function initializeApp() {
  // Both before rendering: React evaluates App with DEV_MODE set, and the
  // first screen, the failure screen included, is in the player's language
  const [isDevMode] = await Promise.all([initDevMode(), initLocale()]);

  // Initialize GameCoordinator
  let game;
  try {
    game = initializeGame();
  } catch (error) {
    // renderErrorUI logs it; rethrowing would print it again as an
    // unhandled rejection
    renderErrorUI(error);
    return;
  }

  // Render application
  // Pass devMode as a prop to ensure React knows about it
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

// Start the application
initializeApp();
