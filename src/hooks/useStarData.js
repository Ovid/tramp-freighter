/**
 * @fileoverview Gives components the star catalog, which lint keeps them from
 * importing.
 */

import { useGame } from '@context/GameContext';

/**
 * Custom hook for accessing star system data
 *
 * Provides access to the static star system data through the Bridge Pattern.
 * Since star data is static and doesn't change during gameplay, this hook
 * simply returns the data without event subscriptions.
 *
 * @returns {import('@game/state/game-state').StarSystem[]}
 */
export function useStarData() {
  const game = useGame();
  return game.starData;
}
