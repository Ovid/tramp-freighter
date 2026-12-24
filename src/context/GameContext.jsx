/**
 * @fileoverview Gives components the GameCoordinator. It carries the instance,
 * not state: components read state through useGameEvent and getters.
 */

import { createContext, useContext } from 'react';

import { useT } from '@hooks/useLocale.js';

/**
 * React Context for providing the game coordinator instance to all components.
 *
 * This is the foundation of the Bridge Pattern that connects the imperative
 * game coordinator to React's declarative component model.
 */
const GameContext = createContext(
  /** @type {import('@game/state/game-coordinator.js').GameCoordinator|null} */ (
    null
  )
);

/**
 * Provider component that makes the game coordinator available to all child components.
 *
 * @param {Object} props
 * @param {import('@game/state/game-coordinator.js').GameCoordinator} props.game - Game coordinator instance
 * @param {React.ReactNode} props.children - Child components
 */
export function GameProvider({ game, children }) {
  const t = useT();
  if (!game) {
    return (
      <div className="game-loading">
        <p>{t('app.loading')}</p>
      </div>
    );
  }

  return <GameContext.Provider value={game}>{children}</GameContext.Provider>;
}

/**
 * Hook to access the game coordinator from context.
 *
 * @returns {import('@game/state/game-coordinator.js').GameCoordinator} The game coordinator instance
 * @throws {Error} If used outside GameProvider
 */
export function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }

  return context;
}
