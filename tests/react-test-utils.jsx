import { GameProvider } from '../src/context/GameContext.jsx';
import { MobileProvider } from '../src/context/MobileContext.jsx';
import { StarmapProvider } from '../src/context/StarmapContext.jsx';

/** Rendering helpers for React tests; game factories live in test-utils.js. */

/**
 * Returns a wrapper component that gives the component or hook under test a
 * game, the mobile context, and the starmap context if `starmap` is passed.
 *
 * @param {GameCoordinator} game
 * @param {object} [options]
 * @param {boolean} [options.isMobile=false]
 * @param {import('../src/context/StarmapContext.jsx').StarmapApi} [options.starmap] -
 *   Needed by a component that reads the starmap (usually noopStarmap)
 * @returns {Function}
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
