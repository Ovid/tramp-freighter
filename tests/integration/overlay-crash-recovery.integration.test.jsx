import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { t } from '@i18n/index.js';
import { createRealGame } from '../test-utils.js';

// A crash in an overlay closes that overlay, not the game.

const CRASH = 'overlay render failed';

async function dockedGame() {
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
  await screen.findByText('Trade');
  return game;
}

function crashTradePanel(game) {
  vi.spyOn(game, 'getCurrentSystemPrices').mockImplementation(() => {
    throw new Error(CRASH);
  });
}

describe('a crash in an overlay', () => {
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

  it('leaves the station up, and Close dismisses the broken panel', async () => {
    const game = await dockedGame();
    crashTradePanel(game);

    fireEvent.click(screen.getByText('Trade'));
    await screen.findByText(new RegExp(CRASH));
    expect(screen.getByText('Refuel')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: t('components.errorBoundary.close') })
    );
    expect(screen.queryByText(new RegExp(CRASH))).not.toBeInTheDocument();
  });

  it('does not carry the error to the next panel the player opens', async () => {
    const game = await dockedGame();
    crashTradePanel(game);

    fireEvent.click(screen.getByText('Trade'));
    await screen.findByText(new RegExp(CRASH));
    fireEvent.click(screen.getByText('Refuel'));

    expect(screen.queryByText(new RegExp(CRASH))).not.toBeInTheDocument();
  });
});
