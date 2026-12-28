import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ShipStatusPanel } from '@features/ship-status/ShipStatusPanel.jsx';
import { ShipNamingDialog } from '@features/title-screen/ShipNamingDialog.jsx';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { SAVE_KEY } from '@game/save-format.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';

import App from '../../src/App.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

/** Saves `game`, after `edit` changes its save, and loads it into a new game */
function reload(game, edit = () => {}) {
  game.saveGame();
  const save = JSON.parse(localStorage.getItem(SAVE_KEY));
  edit(save);
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  const loaded = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  expect(loaded.loadGame()).not.toBeNull();
  loaded.resumeGame();
  return loaded;
}

describe('the game mode', () => {
  it('is chosen once and then kept', () => {
    const game = createRealGame();
    expect(game.chooseGameMode('hard').success).toBe(true);
    expect(game.chooseGameMode('normal').success).toBe(false);
    expect(game.getGameMode()).toBe('hard');
  });

  it('refuses a mode there is not, leaving the choice open', () => {
    const game = createRealGame();
    expect(game.chooseGameMode('easy').success).toBe(false);
    expect(game.chooseGameMode('hard').success).toBe(true);
  });

  it('is normal until it is chosen', () => {
    expect(createRealGame().getGameMode()).toBe('normal');
  });

  it('survives a save and reload', () => {
    const game = createRealGame();
    game.chooseGameMode('hard');
    expect(reload(game).getGameMode()).toBe('hard');
  });

  it.each([
    ['a save from before there were modes', (save) => delete save.meta.mode],
    ['a game saved before the choice', () => {}],
  ])('is normal, for good, in %s', (_label, edit) => {
    const loaded = reload(createRealGame(), edit);
    expect(loaded.getGameMode()).toBe('normal');
    expect(loaded.chooseGameMode('hard').success).toBe(false);
  });
});

describe('choosing the mode of a new game', () => {
  const submit = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

  it('starts on Normal, and says what each mode does', () => {
    render(<ShipNamingDialog onSubmit={vi.fn()} />);
    const normal = screen.getByRole('radio', { name: 'Normal' });
    expect(normal).toBeChecked();
    expect(normal).toHaveAccessibleDescription(
      'If your ship is lost, you are rescued, at a heavy price.'
    );
    expect(
      screen.getByRole('radio', { name: 'Hard' })
    ).toHaveAccessibleDescription(
      'If your ship is lost, you die. The save is deleted.'
    );
  });

  it('hands over the mode that was picked', () => {
    const onSubmit = vi.fn();
    render(<ShipNamingDialog onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Hard' }));
    submit();
    expect(onSubmit).toHaveBeenCalledWith('Rocinante', '', 'hard');
  });

  it('starts the game in it', async () => {
    // jsdom has no WebGL, so the map crashes
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const game = createRealGame();
    render(<App />, { wrapper: createWrapper(game) });
    fireEvent.click(screen.getByText('New Game'));
    fireEvent.click(await screen.findByRole('radio', { name: 'Hard' }));
    submit();
    expect(game.getGameMode()).toBe('hard');
  });
});

describe('Ship Status', () => {
  it.each([
    ['normal', 'Normal'],
    ['hard', 'Hard'],
  ])('names the mode of a %s game', (mode, name) => {
    const game = createRealGame();
    game.chooseGameMode(mode);
    render(<ShipStatusPanel onClose={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
    expect(screen.getByText(`Mode: ${name}`)).toBeInTheDocument();
  });
});
