import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { SOL_SYSTEM_ID } from '../../src/game/constants.js';
import { createWrapper } from '../react-test-utils.jsx';

// Pins the dismissal as the player sees it within one session, without
// caring where the flag is stored.
describe('TradePanel restricted explanation safety net', () => {
  let game;

  beforeEach(() => {
    const storage = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((k) => storage[k] ?? null),
      setItem: vi.fn((k, v) => {
        storage[k] = String(v);
      }),
      removeItem: vi.fn((k) => delete storage[k]),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});

    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
    game.state.player.currentSystem = SOL_SYSTEM_ID; // has restricted goods
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const openPanel = () =>
    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

  const dismissButton = () =>
    screen.queryByRole('button', {
      name: 'Dismiss restricted goods explanation',
    });

  it('the explanation is still shown when the panel is reopened without dismissing it', () => {
    const first = openPanel();
    expect(dismissButton()).toBeInTheDocument();
    first.unmount();

    openPanel();
    expect(dismissButton()).toBeInTheDocument();
  });

  it('once dismissed, the explanation stays gone when the panel is closed and reopened', () => {
    const first = openPanel();
    fireEvent.click(dismissButton());
    expect(dismissButton()).not.toBeInTheDocument();
    first.unmount();

    openPanel();
    expect(screen.getAllByText('RESTRICTED').length).toBeGreaterThan(0);
    expect(dismissButton()).not.toBeInTheDocument();
  });
});
