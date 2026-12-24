import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
  act,
} from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { createRealGame } from '../test-utils.js';

// The station opens and closes with the game's own docked flag, whoever docks
// or undocks the ship.

async function startInOrbit(game) {
  render(
    <GameProvider game={game}>
      <App />
    </GameProvider>
  );
  fireEvent.click(screen.getByText('New Game'));
  const dialog = await screen.findByRole('dialog');
  fireEvent.change(dialog.querySelector('.ship-name-input'), {
    target: { value: 'Persephone' },
  });
  fireEvent.click(within(dialog).getByText('Confirm'));
  fireEvent.click(await screen.findByText('Skip tutorial'));
}

describe('the station view', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, so the starmap's boundary reports its failure
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('opens and closes as the game docks and undocks the ship', async () => {
    const game = createRealGame();
    await startInOrbit(game);
    expect(screen.queryByText('Trade')).toBeNull();

    act(() => {
      game.dock();
    });
    expect(await screen.findByText('Trade')).toBeInTheDocument();

    act(() => {
      game.undock();
    });
    await waitFor(() => expect(screen.queryByText('Trade')).toBeNull());
  });

  it('the HUD Dock button pressed while docked undocks the ship', async () => {
    const game = createRealGame();
    await startInOrbit(game);
    fireEvent.click(await screen.findByText('Dock'));
    await screen.findByText('Trade');

    fireEvent.click(screen.getByText('Dock'));

    await waitFor(() => expect(screen.queryByText('Trade')).toBeNull());
    expect(game.isDocked()).toBe(false);
  });
});
