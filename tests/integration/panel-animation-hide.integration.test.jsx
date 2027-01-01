import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from '../../src/App';
import { NotificationProvider } from '../../src/context/NotificationContext';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Not role queries: each one computes styles across the whole App
const BUTTON = { selector: 'button' };
// The name of a service is a span inside its button
const IN_BUTTON = { selector: 'button *' };

const tradePanel = () => document.querySelector('#trade-panel');
const systemPanel = () => screen.queryByText('Spectral Class:');
const station = () => document.querySelector('#station-interface');

describe('panels open when the ship jumps', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, and the errors it logs are expected
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function startInOrbit() {
    game = createRealGame();
    render(
      <NotificationProvider>
        <App />
      </NotificationProvider>,
      { wrapper: createWrapper(game) }
    );
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByText('Confirm'));
    fireEvent.click(await screen.findByText('Skip tutorial'));
    // New Game seeds the encounters from the clock; one on arrival would
    // cover the station
    game.state.meta.seed = '';
  }

  function onPhone() {
    vi.spyOn(window, 'matchMedia').mockImplementation(() => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  }

  async function dockWithTradeOpen() {
    fireEvent.click(screen.getByText('Dock', BUTTON));
    fireEvent.click(await screen.findByText('Trade', IN_BUTTON));
    expect(tradePanel()).toBeInTheDocument();
  }

  /**
   * Jumps to Alpha Centauri through the Routes panel.
   *
   * @returns {Promise<() => Promise<void>>} Ends the jump's animation
   */
  async function jumpFromRoutes() {
    fireEvent.click(screen.getByText('Routes', BUTTON));
    fireEvent.click(screen.getByText('Alpha Centauri', IN_BUTTON));
    let finish = () => {};
    game.setJumpAnimator(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        })
    );
    await act(async () => {
      fireEvent.click(screen.getByText('Jump to System', BUTTON));
    });
    expect(game.isJumping()).toBe(true);
    return () => act(async () => finish());
  }

  async function dockOnArrival() {
    expect(game.isJumping()).toBe(false);
    expect(game.getPlayer().currentSystem).toBe(1);
    fireEvent.click(screen.getByText('Dock', BUTTON));
    await screen.findByText('Undock', BUTTON);
  }

  // The open map hides the station and its panel from a docked ship too, and
  // only then offers the way back
  function expectAwayFromDock() {
    expect(game.isDocked()).toBe(false);
    expect(screen.queryByText('Back to station', BUTTON)).toBeNull();
    expect(station()).toBeNull();
    expect(tradePanel()).toBeNull();
  }

  it('a jump from the dock leaves the station and its trade panel', async () => {
    await startInOrbit();
    await dockWithTradeOpen();

    const finishJump = await jumpFromRoutes();
    expectAwayFromDock();

    await finishJump();
    expectAwayFromDock();
  });

  // F8 in paad/test-roadmap/test-roadmap-findings.md
  it('after a jump from the map, the station shows only once something else redraws the screen', async () => {
    await startInOrbit();
    await dockWithTradeOpen();
    const finishJump = await jumpFromRoutes();
    await finishJump();

    fireEvent.click(screen.getByText('Dock', BUTTON));
    expect(game.isDocked()).toBe(true);
    expect(station()).toBeNull();

    fireEvent.click(screen.getByText('Routes', BUTTON));
    expect(station()).toBeInTheDocument();
    expect(tradePanel()).toBeNull();
  });

  it('opening the map closes the trade panel', async () => {
    await startInOrbit();
    await dockWithTradeOpen();

    fireEvent.click(screen.getByText('Routes', BUTTON));
    await screen.findByText('Back to station', BUTTON);
    expect(tradePanel()).toBeNull();

    fireEvent.click(screen.getByText('Back to station', BUTTON));
    expect(tradePanel()).toBeNull();
  });

  // Undocked by the game, not by the Undock button or the map, which both
  // close the panel themselves and would hide a jump that doesn't
  it('a jump closes a panel the station took with it', async () => {
    await startInOrbit();
    await dockWithTradeOpen();
    act(() => {
      game.undock();
    });

    const finishJump = await jumpFromRoutes();
    await finishJump();

    await dockOnArrival();
    expect(tradePanel()).toBeNull();
  });

  it('a jump from orbit does not open the station on arrival', async () => {
    await startInOrbit();

    const finishJump = await jumpFromRoutes();
    expect(station()).toBeNull();
    await finishJump();

    expect(game.getPlayer().currentSystem).toBe(1);
    expect(station()).toBeNull();
  });

  it('a refused jump leaves the station and its trade panel open', async () => {
    await startInOrbit();
    await dockWithTradeOpen();

    let result;
    await act(async () => {
      // No wormhole joins Sol to this system
      result = await game.executeJump(50);
    });

    expect(result.success).toBe(false);
    expect(station()).toBeInTheDocument();
    expect(tradePanel()).toBeInTheDocument();
  });

  // The ship leaves by the game, for the reason given above
  it('on a desktop, docking keeps the system panel for the map', async () => {
    await startInOrbit();
    fireEvent.click(screen.getByText('Routes', BUTTON));
    expect(systemPanel()).toBeInTheDocument();

    fireEvent.click(screen.getByText('Dock', BUTTON));
    await screen.findByText('Undock', BUTTON);
    expect(systemPanel()).toBeNull();
    act(() => {
      game.undock();
    });

    expect(systemPanel()).toBeInTheDocument();
  });

  it('on a phone, docking closes the system panel', async () => {
    onPhone();
    await startInOrbit();
    fireEvent.click(screen.getByLabelText('Expand HUD'));
    const routes = screen.getByText('Routes', BUTTON);
    const dock = screen.getByText('Dock', BUTTON);

    // In one act, because the panel locks the phone's HUD as soon as it shows
    act(() => {
      fireEvent.click(routes);
      fireEvent.click(dock);
    });
    await screen.findByText('Undock', BUTTON);
    act(() => {
      game.undock();
    });

    expect(station()).toBeNull();
    expect(systemPanel()).toBeNull();
  });

  it('on a phone, undocking closes a system panel opened from the dock', async () => {
    onPhone();
    await startInOrbit();
    const pressInHud = (name) => {
      fireEvent.click(screen.getByLabelText('Expand HUD'));
      fireEvent.click(screen.getByText(name, BUTTON));
    };
    pressInHud('Dock');
    await screen.findByText('Undock', BUTTON);
    pressInHud('Routes');
    fireEvent.click(await screen.findByText('Back to station', BUTTON));

    fireEvent.click(await screen.findByText('Undock', BUTTON));

    expect(game.isDocked()).toBe(false);
    expect(systemPanel()).toBeNull();
  });
});
