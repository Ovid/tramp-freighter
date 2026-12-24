/**
 * @fileoverview Gives components the GameCoordinator. It carries the instance,
 * not state: components read state through useGameEvent and getters.
 */

import { createContext, useContext } from 'react';

import { useT } from '@hooks/useLocale.js';

const GameContext = createContext(
  /** @type {import('@game/state/game-coordinator.js').GameCoordinator|null} */ (
    null
  )
);

/**
 * @param {Object} props
 * @param {import('@game/state/game-coordinator.js').GameCoordinator} props.game -
 *   While it is missing, a loading message replaces `children`
 * @param {React.ReactNode} props.children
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
 * @returns {import('@game/state/game-coordinator.js').GameCoordinator}
 * @throws {Error} If used outside GameProvider
 */
export function useGame() {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }

  return context;
}
