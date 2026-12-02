import { useMemo } from 'react';

import { useGame } from '@context/GameContext.jsx';

/** @typedef {import('@game/state/game-coordinator.js').GameCoordinator} GameCoordinator */

/**
 * Each action forwards to the coordinator method of the same signature.
 *
 * @typedef {object} NavigationActions
 * @property {GameCoordinator['executeJump']} executeJump
 */

/**
 * Hook providing navigation-related game actions.
 *
 * @returns {NavigationActions} Navigation action methods
 */
export function useNavigationActions() {
  const game = useGame();

  return useMemo(
    () => ({
      executeJump: (targetSystemId) => game.executeJump(targetSystemId),
    }),
    [game]
  );
}
