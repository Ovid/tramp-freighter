import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen, fireEvent, within } from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { t } from '@i18n/index.js';
import { NotificationProvider } from '@context/NotificationContext.jsx';
import { createRealGame } from '../test-utils.js';

// A crash in an overlay closes that overlay, not the game.

const CRASH = 'overlay render failed';

async function dockedGame() {
  const game = createRealGame();
  render(
    <GameProvider game={game}>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </GameProvider>
  );
  fireEvent.click(screen.getByText('New Game'));
  const dialog = await screen.findByRole('dialog');
  fireEvent.change(dialog.querySelector('.ship-name-input'), {
    target: { value: 'Persephone' },
  });
  fireEvent.click(within(dialog).getByText('Confirm'));
  fireEvent.click(await screen.findByText('Skip tutorial'));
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
    const message = (await screen.findByText(new RegExp(CRASH))).closest(
      '.fallback'
    );
    expect(screen.getByText('Refuel')).toBeInTheDocument();

    fireEvent.click(
      within(message).getByRole('button', {
        name: t('components.errorBoundary.close'),
      })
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

  it('of the tutorial can be closed, and a replay starts it afresh', async () => {
    const game = await dockedGame();
    // A step with no text is the one crash that reaches only the box
    act(() => game.setPreference('tutorialStep', 'no such step'));
    const error = screen.getByText(/TypeError/);
    fireEvent.click(
      within(error.closest('.fallback')).getByRole('button', {
        name: t('components.errorBoundary.close'),
      })
    );
    expect(screen.queryByText(/TypeError/)).toBeNull();

    act(() => {
      game.startTutorial();
    });
    expect(screen.getByRole('region', { name: 'First run' })).toBeVisible();
  });

  // jsdom has no WebGL, so the star map crashes in every test here, as it
  // does for a player whose browser has none
  describe('of the star map', () => {
    const closeButtons = () =>
      screen.queryAllByRole('button', {
        name: t('components.errorBoundary.close'),
      });

    it('can be closed, and stays closed at the station', async () => {
      await dockedGame();
      expect(closeButtons()).toHaveLength(1);

      fireEvent.click(closeButtons()[0]);
      expect(
        screen.queryByText(t('components.errorBoundary.heading'))
      ).toBeNull();

      fireEvent.click(screen.getByText('Star map'));
      expect(
        screen.queryByText(t('components.errorBoundary.heading'))
      ).toBeNull();
    });

    // The tutorial's last step and the skip notice name both buttons
    it('leaves achievements and settings, without what only a map can do', async () => {
      await dockedGame();
      expect(
        screen.getByRole('button', { name: 'Achievements' })
      ).toBeVisible();
      fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
      for (const name of ['Zoom In', 'Zoom Out']) {
        expect(screen.queryByRole('button', { name })).toBeNull();
      }
      for (const name of ['Star Rotation', 'Boundary', 'Regions']) {
        expect(screen.queryByText(name)).toBeNull();
      }
      expect(screen.getByText('Replay tutorial')).toBeVisible();

      fireEvent.click(screen.getByRole('button', { name: 'Instructions' }));
      expect(
        screen.getByRole('dialog', { name: "Captain's Briefing" })
      ).toBeVisible();
    });

    it('leaves Find Star working before its message is closed', async () => {
      await dockedGame();
      fireEvent.click(screen.getByRole('button', { name: 'Toggle settings' }));
      fireEvent.click(
        screen.getByRole('combobox', { name: 'Find star system' })
      );
      fireEvent.click(screen.getByRole('option', { name: /Alpha Centauri/ }));
      expect(
        screen.getByRole('heading', { name: /Alpha Centauri/ })
      ).toBeInTheDocument();
    });

    it('leaves the connection list able to pick a system to jump to', async () => {
      await dockedGame();
      fireEvent.click(closeButtons()[0]);
      fireEvent.click(screen.getByText('System Info'));

      fireEvent.click(screen.getByRole('button', { name: /Alpha Centauri/ }));
      expect(
        screen.getByRole('heading', { name: /Alpha Centauri/ })
      ).toBeInTheDocument();
    });
  });
});
