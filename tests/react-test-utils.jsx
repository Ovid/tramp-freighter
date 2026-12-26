import { fireEvent } from '@testing-library/react';

import { DOUBLE_CLICK_MS } from '../src/components/ui-config.js';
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

// jsdom's own times would make one test's first click part of the last one's run
let clock = 0;

/**
 * Clicks with the pointer at a chosen time. fireEvent.click alone has detail 0,
 * which stands for the keyboard.
 *
 * @param {Element} element
 * @param {object} [options]
 * @param {number} [options.detail=1] - The browser's count. Safari and Firefox
 *   send 1 for every tap
 * @param {number} [options.after] - Milliseconds since the last clickAt; by
 *   default, too long to be part of the same run
 * @param {number} [options.x=0]
 */
export function clickAt(
  element,
  { detail = 1, after = DOUBLE_CLICK_MS * 10, x = 0 } = {}
) {
  const click = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    detail,
    clientX: x,
  });
  clock += after;
  Object.defineProperty(click, 'timeStamp', { value: clock });
  fireEvent(element, click);
}

/**
 * Taps twice in one place, as a browser reports it that counts every tap as the
 * first.
 *
 * @param {() => Element} target - Read before each tap, because the first can
 *   put another button in its place
 */
export function doubleTap(target) {
  clickAt(target());
  clickAt(target(), { after: 100 });
}

/**
 * Taps a button that opened something and stayed where it was, then `element`,
 * which came up just beside it. The app-wide filter takes that for a move
 * between neighbors, so only the element's own guard can refuse it.
 *
 * @param {Element} element
 */
export function tapBesideOpener(element) {
  const opener = document.body.appendChild(document.createElement('button'));
  opener.getBoundingClientRect = () => new DOMRect(0, 0, 10, 20);
  clickAt(opener, { x: 5 });
  clickAt(element, { after: 100, x: 20 });
  opener.remove();
}

/** Starmap methods for tests that render starmap UI without a real scene. */
export const noopStarmap = { selectStarById: () => {}, deselectStar: () => {} };
