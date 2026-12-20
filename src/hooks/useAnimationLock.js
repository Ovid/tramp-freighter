import { useGame } from '@context/GameContext';

/**
 * Checks whether a jump holds the player's input, read when called so a jump
 * started after this render still counts. Changes in the lock do not
 * re-render; callers poll or re-check on their own events.
 *
 * Returns a new object every render on purpose: QuickAccessButtons lists it as
 * an effect dependency, so each render re-checks the lock without waiting for
 * a poll. Memoizing it would drop that re-check.
 *
 * @returns {{isLocked: () => boolean}} isLocked is true while a jump is in
 *   progress
 */
export function useAnimationLock() {
  const game = useGame();
  return {
    isLocked: () => game.isJumping(),
  };
}
