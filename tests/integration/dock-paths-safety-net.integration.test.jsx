import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
} from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { t } from '@i18n/index.js';
import { createRealGame } from '../test-utils.js';

// Both ways off the station leave the player in orbit with the station
// closed, and both leave the game able to dock again.

async function startDocked(game) {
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
  fireEvent.click(await screen.findByLabelText('Close modal'));
  fireEvent.click(await screen.findByText('Dock'));
  await screen.findByText('Trade');
}

describe('leaving the station', () => {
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

  it('the HUD Dock button pressed while docked returns to orbit', async () => {
    const game = createRealGame();
    await startDocked(game);

    fireEvent.click(screen.getByText('Dock'));

    await waitFor(() => expect(screen.queryByText('Trade')).toBeNull());
    fireEvent.click(screen.getByText('Dock'));
    await screen.findByText('Trade');
  });

  it('the station close button returns to orbit, and the ship can dock again', async () => {
    const game = createRealGame();
    await startDocked(game);

    fireEvent.click(screen.getByLabelText(t('station.menu.close')));

    await waitFor(() => expect(screen.queryByText('Trade')).toBeNull());
    fireEvent.click(screen.getByText('Dock'));
    await screen.findByText('Trade');
  });
});
