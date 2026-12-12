import { useGame } from '@context/GameContext';

/**
 * Checks for the jump animation's input lock, read when called so a star map
 * mounted after this render still counts. Changes in the lock do not
 * re-render; callers poll or re-check on their own events.
 *
 * Returns a new object every render on purpose: QuickAccessButtons lists it as
 * an effect dependency, so each render re-checks the lock without waiting for
 * a poll. Memoizing it would drop that re-check.
 *
 * @returns {{isLocked: () => boolean, isAnimating: () => boolean}} isLocked is
 *   true while input is locked; isAnimating is true while an animation plays
 */
export function useAnimationLock() {
  const game = useGame();
  return {
    isLocked: () => game.isInputLocked(),
    isAnimating: () => game.isAnimating(),
  };
}
