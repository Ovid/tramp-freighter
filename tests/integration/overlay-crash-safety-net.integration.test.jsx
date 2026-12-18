import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { createRealGame } from '../test-utils.js';

// Pins what the player sees when a station panel throws while it renders:
// the error itself, not a blank page.

const CRASH = 'trade panel render failed';

describe('a station panel that throws while rendering', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // React reports every caught render error, and jsdom has no WebGL
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('shows the error message to the player', async () => {
    const game = createRealGame();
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
    const trade = await screen.findByText('Trade');

    vi.spyOn(game, 'getCurrentSystemPrices').mockImplementation(() => {
      throw new Error(CRASH);
    });
    fireEvent.click(trade);

    expect(await screen.findByText(new RegExp(CRASH))).toBeInTheDocument();
  });
});
