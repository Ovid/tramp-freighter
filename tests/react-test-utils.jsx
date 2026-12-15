import { GameProvider } from '../src/context/GameContext.jsx';
import { MobileProvider } from '../src/context/MobileContext.jsx';
import { StarmapProvider } from '../src/context/StarmapContext.jsx';

/**
 * React Testing Library utilities for testing React components and hooks.
 *
 * Provides common test setup functions to avoid duplication across React test files.
 */

/**
 * Creates a wrapper component with GameProvider and MobileProvider for testing
 * hooks and components.
 *
 * This wrapper provides the GameCoordinator context and mobile detection context
 * to components under test, enabling them to use useGame, useGameEvent,
 * useGameAction, and useMobile hooks.
 *
 * Used with React Testing Library's renderHook and render functions.
 *
 * @param {GameCoordinator} game - The GameCoordinator instance to provide
 * @param {object} [options] - Optional configuration
 * @param {boolean} [options.isMobile=false] - Whether to simulate mobile mode
 * @param {import('../src/context/StarmapContext.jsx').StarmapApi} [options.starmap] -
 *   Starmap methods for a component that reads the starmap (usually noopStarmap)
 * @returns {Function} Wrapper component that provides GameContext and MobileContext
 *
 * @example
 * const game = createRealGame();
 *
 * const { result } = renderHook(() => useGameEvent('creditsChanged'), {
 *   wrapper: createWrapper(game),
 * });
 */
export function createWrapper(game, { isMobile = false, starmap } = {}) {
  return function Wrapper({ children }) {
    return (
      <GameProvider game={game}>
        <MobileProvider isMobile={isMobile}>
          {starmap ? (
            <StarmapProvider value={starmap}>{children}</StarmapProvider>
          ) : (
            children
          )}
        </MobileProvider>
      </GameProvider>
    );
  };
}

/** Starmap methods for tests that render starmap UI without a real scene. */
export const noopStarmap = { selectStarById: () => {}, deselectStar: () => {} };
