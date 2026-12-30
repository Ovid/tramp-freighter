import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, render, screen, fireEvent, within } from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { starName } from '@game/utils/display-names.js';
import { t } from '@i18n/index.js';
import { NotificationProvider } from '@context/NotificationContext.jsx';
import { createRealGame } from '../test-utils.js';

// A crash in an overlay closes that overlay, not the game.

const CRASH = 'overlay render failed';
const BARNARDS_STAR = 4;
const SIRIUS_A = 7;

// Not a role and name: finding by both computes styles across the whole App,
// which took nearly all of these tests' time
const BUTTON = { selector: 'button' };
const HEADING = { selector: 'h1, h2, h3' };
const CLOSE = t('components.errorBoundary.close');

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
  const confirm = await screen.findByText('Confirm');
  const dialog = confirm.closest('[role="dialog"]');
  fireEvent.change(dialog.querySelector('#ship-name'), {
    target: { value: 'Persephone' },
  });
  fireEvent.click(confirm);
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

    fireEvent.click(within(message).getByText(CLOSE, BUTTON));
    expect(screen.queryByText(new RegExp(CRASH))).not.toBeInTheDocument();
  });

  it('of the station itself lets the ship undock, and keeps the game going', async () => {
    const game = await dockedGame();
    vi.spyOn(game, 'getNPCsHere').mockImplementation(() => {
      throw new Error(CRASH);
    });
    act(() => {
      game.undock();
    });
    fireEvent.click(screen.getByText('Dock'));
    const message = screen.getByText(new RegExp(CRASH)).closest('.fallback');
    expect(screen.getByLabelText('Game HUD')).toBeInTheDocument();

    fireEvent.click(within(message).getByText(CLOSE, BUTTON));
    expect(game.isDocked()).toBe(false);
    expect(screen.queryByText(new RegExp(CRASH))).toBeNull();
    expect(screen.getByText('Dock')).toBeInTheDocument();
  });

  it('does not carry the error to the next panel the player opens', async () => {
    const game = await dockedGame();
    crashTradePanel(game);

    fireEvent.click(screen.getByText('Trade'));
    await screen.findByText(new RegExp(CRASH));
    fireEvent.click(screen.getByText('Refuel'));

    expect(screen.queryByText(new RegExp(CRASH))).not.toBeInTheDocument();
  });

  it('of the system panel does not follow the player to the next system', async () => {
    const game = await dockedGame();
    const preview = game.previewJump.bind(game);
    vi.spyOn(game, 'previewJump').mockImplementation((id) => {
      if (id === BARNARDS_STAR) throw new Error(CRASH);
      return preview(id);
    });
    const pick = (id) => {
      fireEvent.click(
        screen.getByLabelText('Find star system', {
          selector: '[role="combobox"]',
        })
      );
      fireEvent.click(
        screen.getByText(starName(id), { selector: '[role="option"]' })
      );
    };
    fireEvent.click(screen.getByLabelText('Toggle settings', BUTTON));

    // Picked over a working panel, so the crash comes with the new system
    pick(SIRIUS_A);
    pick(BARNARDS_STAR);
    expect(screen.getByText(new RegExp(CRASH))).toBeInTheDocument();

    pick(SIRIUS_A);
    expect(screen.queryByText(new RegExp(CRASH))).not.toBeInTheDocument();
    expect(screen.getByText(starName(SIRIUS_A), HEADING)).toBeInTheDocument();
  });

  it('of the tutorial can be closed, and a replay starts it afresh', async () => {
    const game = await dockedGame();
    // A step with no text is the one crash that reaches only the box
    act(() => game.setPreference('tutorialStep', 'no such step'));
    const error = screen.getByText(/TypeError/);
    fireEvent.click(
      within(error.closest('.fallback')).getByText(CLOSE, BUTTON)
    );
    expect(screen.queryByText(/TypeError/)).toBeNull();

    act(() => {
      game.startTutorial();
    });
    expect(
      screen.getByLabelText('First run', { selector: 'section' })
    ).toBeVisible();
  });

  // jsdom has no WebGL, so the star map crashes in every test here, as it
  // does for a player whose browser has none
  describe('of the star map', () => {
    const closeButtons = () => screen.queryAllByText(CLOSE, BUTTON);

    it('can be closed, and stays closed at the station', async () => {
      await dockedGame();
      expect(closeButtons()).toHaveLength(1);

      fireEvent.click(closeButtons()[0]);
      expect(
        screen.queryByText(t('components.errorBoundary.heading'))
      ).toBeNull();

      fireEvent.click(screen.getByText('Routes', BUTTON));
      expect(
        screen.queryByText(t('components.errorBoundary.heading'))
      ).toBeNull();
    });

    it('says what a map needs, and offers Reload beside Close', async () => {
      await dockedGame();
      expect(
        screen.getByText(/WebGL 2.*Reload.*hardware acceleration/)
      ).toBeVisible();
      expect(
        screen.queryByText(t('components.errorBoundary.closeMessage'))
      ).toBeNull();
      expect(
        screen.getByText(t('components.errorBoundary.reload'), BUTTON)
      ).toBeVisible();
      expect(closeButtons()).toHaveLength(1);
    });

    // The tutorial's last step and the skip notice name both buttons
    it('leaves achievements and settings, without what only a map can do', async () => {
      await dockedGame();
      expect(screen.getByLabelText('Achievements', BUTTON)).toBeVisible();
      fireEvent.click(screen.getByLabelText('Toggle settings', BUTTON));
      const mapOnly = [
        'Zoom In',
        'Zoom Out',
        'Star Rotation',
        'Boundary',
        'Regions',
      ];
      for (const name of mapOnly) {
        expect(screen.queryByText(name)).toBeNull();
      }
      expect(screen.getByText('Replay tutorial')).toBeVisible();

      fireEvent.click(screen.getByText('Instructions', BUTTON));
      expect(
        screen.getByLabelText("Captain's Briefing", {
          selector: 'dialog, [role="dialog"]',
        })
      ).toBeVisible();
    });

    it('leaves Find Star working before its message is closed', async () => {
      await dockedGame();
      fireEvent.click(screen.getByLabelText('Toggle settings', BUTTON));
      fireEvent.click(
        screen.getByLabelText('Find star system', {
          selector: '[role="combobox"]',
        })
      );
      fireEvent.click(
        screen.getByText(/Alpha Centauri/, { selector: '[role="option"]' })
      );
      expect(screen.getByText(/Alpha Centauri/, HEADING)).toBeInTheDocument();
    });

    it('leaves the connection list able to pick a system to jump to', async () => {
      await dockedGame();
      fireEvent.click(closeButtons()[0]);
      fireEvent.click(screen.getByText('Routes'));

      fireEvent.click(screen.getByLabelText(/Alpha Centauri/, BUTTON));
      expect(screen.getByText(/Alpha Centauri/, HEADING)).toBeInTheDocument();
    });
  });
});
