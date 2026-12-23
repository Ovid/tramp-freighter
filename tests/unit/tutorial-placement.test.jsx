import { readFileSync } from 'node:fs';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Tutorial } from '@features/tutorial/Tutorial.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const css = (path) => readFileSync(path, 'utf-8');

describe('where the tutorial box sits', () => {
  /** @type {ReturnType<typeof createRealGame>} */
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame({ seed: 'tutorial' });
    game.startTutorial();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /** @param {number} width - The window's, in pixels */
  function renderAt(width, props = {}, height = 900) {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches:
        width <= Number(/max-width: (\d+)px/.exec(query)?.[1]) ||
        height <= Number(/max-height: (\d+)px/.exec(query)?.[1]),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const element = (extra = {}) => (
      <Tutorial
        atStation={false}
        viewingSystemId={null}
        stationPanelOpen={false}
        {...props}
        {...extra}
      />
    );
    const view = render(element(), {
      wrapper: createWrapper(game, { isMobile: width <= 600 }),
    });
    return { update: (extra) => view.rerender(element(extra)) };
  }

  const shrunk = () =>
    screen.queryByRole('button', { name: 'Show the tutorial' }) !== null;
  const heightOnPage = () =>
    document.documentElement.style.getPropertyValue('--tutorial-height');

  it.each([
    [375, 'a station panel', { atStation: true, stationPanelOpen: true }, true],
    [375, 'a system panel', { viewingSystemId: SOL }, true],
    [375, 'no panel', {}, false],
    [
      1439,
      'a station panel',
      { atStation: true, stationPanelOpen: true },
      true,
    ],
    [
      1440,
      'a station panel',
      { atStation: true, stationPanelOpen: true },
      false,
    ],
    [1050, 'a system panel', { viewingSystemId: SOL }, true],
    [1051, 'a system panel', { viewingSystemId: SOL }, false],
    [1000, 'no panel', {}, false],
  ])(
    'at %ipx with %s, the box starts shrunk or not',
    (width, _panel, props, expected) => {
      renderAt(width, props);
      expect(shrunk()).toBe(expected);
    }
  );

  it('a phone on its side has no height for it, so it starts shrunk', () => {
    renderAt(667, { atStation: true }, 375);
    expect(shrunk()).toBe(true);
  });

  it("the player's choice holds until a panel opens or closes", () => {
    const { update } = renderAt(375, { atStation: true });
    fireEvent.click(
      screen.getByRole('button', { name: 'Shrink the tutorial' })
    );
    act(() => game.setPreference('tutorialStep', 'buy'));
    expect(shrunk()).toBe(true);

    update({ stationPanelOpen: true });
    expect(shrunk()).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Show the tutorial' }));
    act(() => game.setPreference('tutorialStep', 'pick'));
    expect(shrunk()).toBe(false);

    // Neither choice comes back with its panel
    update({ stationPanelOpen: false });
    expect(shrunk()).toBe(false);
    update({ stationPanelOpen: true });
    expect(shrunk()).toBe(true);
  });

  it('its height is on the page while it shows, and gone after', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(180);
    renderAt(375);
    expect(heightOnPage()).toBe('180px');
    act(() => game.skipTutorial());
    expect(heightOnPage()).toBe('');
  });

  // The home indicator's room is padding, which the default box leaves out
  it('its height is measured again when only its padding changes', () => {
    const observe = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe;
        disconnect() {}
      }
    );
    renderAt(375);
    vi.unstubAllGlobals();
    expect(observe).toHaveBeenCalledWith(expect.any(HTMLElement), {
      box: 'border-box',
    });
  });

  it('full-screen panels leave room for it at their foot', () => {
    expect(css('src/components/styles/panel.module.css')).toMatch(
      /\.fullscreen-mobile\.fullscreen-mobile\s*\{[^}]*padding-bottom:[^;]*var\(--tutorial-height, 0px\)/
    );
    // The docked screen is one of them; its own padding would win
    const station = css('src/features/station/StationMenu.module.css');
    const phone = station.slice(station.indexOf('(max-width: 600px)'));
    expect(phone).not.toContain('padding-bottom');
  });

  // Otherwise Tab leaves the focused button behind the box
  it('full-screen panels scroll a focused button clear of it', () => {
    expect(css('src/components/styles/panel.module.css')).toMatch(
      /\.fullscreen-mobile\.fullscreen-mobile\s*\{[^}]*scroll-padding-bottom: var\(--tutorial-height, 0px\)/
    );
  });

  // The services are down the right, and the steps ask for them with
  // another service's panel still open
  it('sits on the left beside a station panel', () => {
    const [, besidePanel] = /\n\.beside-panel \{([^}]*)\}/.exec(
      css('src/features/tutorial/Tutorial.module.css')
    );
    expect(besidePanel).toMatch(/left: 20px/);
    expect(besidePanel).toMatch(/right: auto/);
  });

  // The panel reaches the foot of a narrow window, with Jump at its own foot
  it('moves off the system panel on a window with no room between', () => {
    expect(css('src/features/tutorial/Tutorial.module.css')).toMatch(
      /@media \(min-width: 601px\) and \(max-width: 1050px\) \{\s*\.tutorial:not\(\.at-station\):not\(\.on-map\) \{[^}]*left: 20px;\s*right: auto;/
    );
  });

  // The two together reach Back to station
  it("takes the region legend's place on a phone", () => {
    const legend = css('src/features/navigation/RegionLegend.module.css');
    expect(legend.slice(legend.indexOf('(max-width: 600px)'))).toMatch(
      /:global\(body:has\(\[data-tutorial\]\)\) \.region-legend \{\s*display: none;/
    );
  });

  // The last step asks for the settings menu, which opens where the box sits
  // beside a station panel
  it('the open settings menu covers it', () => {
    expect(css('src/features/navigation/CameraControls.module.css')).toMatch(
      /\.camera-controls:has\(\.settings-panel\) \{\s*z-index: calc\(var\(--z-tutorial\) \+ 1\);/
    );
  });

  // Full screen on a phone, where its default layer is under the box
  it('a story event covers it', () => {
    expect(
      css('src/features/narrative/NarrativeEventPanel.module.css')
    ).toMatch(/--z-fullscreen-mobile:\s*var\(--z-modal\)/);
  });
});
