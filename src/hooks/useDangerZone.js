/** @fileoverview Reads a system's danger zone. */

import { useGame } from '@context/GameContext';

/**
 * The system's danger zone. It never changes during a game, so the component
 * subscribes to nothing.
 *
 * @param {number} systemId
 * @returns {import('@game/state/game-state').DangerZone}
 */
export function useDangerZone(systemId) {
  const game = useGame();
  return game.getDangerZone(systemId);
}
