/**
 * @fileoverview Gives components the star catalog, which lint keeps them from
 * importing.
 */

import { useGame } from '@context/GameContext';

/**
 * The star catalog. It never changes, so the component subscribes to nothing.
 *
 * @returns {import('@game/state/game-state').StarSystem[]}
 */
export function useStarData() {
  const game = useGame();
  return game.starData;
}
