/** @fileoverview Reads a system's danger zone. */

import { useGame } from '@context/GameContext';

/**
 * Custom hook for accessing danger zone information
 *
 * Provides access to danger zone classification through the Bridge Pattern.
 * Since danger zones are static based on system ID and don't change during
 * gameplay, this hook simply returns the classification without event subscriptions.
 *
 * @param {number} systemId - The system ID to get danger zone for
 * @returns {import('@game/state/game-state').DangerZone} Danger zone classification
 */
export function useDangerZone(systemId) {
  const game = useGame();
  return game.getDangerZone(systemId);
}
