import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { TitleScreen } from '@features/title-screen/TitleScreen';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { SAVE_KEY } from '@game/save-format.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * A load-time repair that drops or resets the player's data is reported to
 * the player, not only to the console.
 *
 * Feature: save-load
 */

/** @param {(state: any) => void} damage */
function writeSave(damage) {
  const state = JSON.parse(JSON.stringify(createRealGame().getState()));
  damage(state);
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function bootedGame() {
  const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  expect(game.loadGame()).toBeTruthy();
  return game;
}

describe('Load repairs reach the player', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('a clean save reports no repairs', () => {
    writeSave(() => {});
    expect(bootedGame().getLoadRepairs()).toEqual([]);
  });

  it('reports each kind of repair the load made', () => {
    writeSave((s) => {
      s.player.credits = null;
      s.stats.creditsEarned = null;
      s.ship.quirks = ['no_such_quirk'];
      s.ship.upgrades = ['no_such_upgrade'];
    });
    expect(bootedGame().getLoadRepairs()).toEqual([
      'credits',
      'stats',
      'quirks',
      'upgrades',
    ]);
  });

  it('keeps the repairs on the title screen after a save is written', () => {
    writeSave((s) => (s.player.credits = null));
    const game = bootedGame();
    game.saveGame();
    expect(game.getLoadRepairs()).toEqual(['credits']);
  });

  it('clears the repairs when the player continues the game', () => {
    writeSave((s) => (s.player.credits = null));
    const game = bootedGame();
    game.resumeGame();
    expect(game.getLoadRepairs()).toEqual([]);
  });

  it('clears the repairs when the player starts a new game', () => {
    writeSave((s) => (s.player.credits = null));
    const game = bootedGame();
    game.initNewGame();
    expect(game.getLoadRepairs()).toEqual([]);
  });

  it('tells the player on the title screen what was repaired', () => {
    writeSave((s) => {
      s.player.credits = null;
      s.ship.upgrades = ['no_such_upgrade'];
    });
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(bootedGame()),
    });

    const notice = screen.getByRole('status');
    expect(notice).toHaveTextContent('reset to zero');
    expect(notice).toHaveTextContent('upgrade this version of the game');
    expect(
      screen.getByRole('button', { name: 'Continue Game' })
    ).toBeInTheDocument();
  });

  it('shows no repair notice for a clean save', () => {
    writeSave(() => {});
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(bootedGame()),
    });
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows a repair the Continue reload found before starting the game', () => {
    writeSave(() => {});
    const onStartGame = vi.fn();
    render(<TitleScreen onStartGame={onStartGame} />, {
      wrapper: createWrapper(bootedGame()),
    });
    // Another tab, on another version, rewrote the save after boot
    writeSave((s) => (s.player.credits = null));

    const continueButton = screen.getByRole('button', {
      name: 'Continue Game',
    });
    fireEvent.click(continueButton);
    expect(onStartGame).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('reset to zero');

    fireEvent.click(continueButton);
    expect(onStartGame).toHaveBeenCalledWith(false);
  });
});
