import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { SAVE_KEY } from '../../src/game/save-format.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Pins what the player is told when a save is rejected, so logging changes
// in the load path cannot alter or swallow the reason.
// The reason stays in getLoadError and the console; the player is told what to do
const LOAD_ERROR_TEXT =
  'Your saved game could not be loaded. Starting a new game will replace it.';

describe('Load error safety net', () => {
  let store;

  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key) => (key in store ? store[key] : null)),
      setItem: vi.fn((key, value) => {
        store[key] = value;
      }),
      removeItem: vi.fn((key) => {
        delete store[key];
      }),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function writeValidSave(mutate = () => {}) {
    const writer = createRealGame();
    writer.updateShipName('Safety Net');
    const state = JSON.parse(JSON.stringify(writer.getState()));
    mutate(state);
    store[SAVE_KEY] = JSON.stringify(state);
  }

  function renderTitle(game) {
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
  }

  it('a valid save loads with no load error and offers Continue', () => {
    writeValidSave();
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.loadGame()).not.toBeNull();
    expect(game.getLoadError()).toBeNull();
    expect(game.getShip().name).toBe('Safety Net');

    renderTitle(game);
    expect(screen.getByText('Continue Game')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('corrupt JSON returns no state and the title screen shows the reason instead of Continue', () => {
    store[SAVE_KEY] = '{not json';
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.loadGame()).toBeNull();
    expect(game.getLoadError()).toBe(
      'Save data is corrupted and could not be read'
    );

    renderTitle(game);
    expect(screen.getByRole('alert')).toHaveTextContent(LOAD_ERROR_TEXT);
    expect(screen.queryByText('Continue Game')).not.toBeInTheDocument();
  });

  it('an incompatible version is named on the title screen instead of Continue', () => {
    writeValidSave((state) => {
      state.meta.version = '0.0.1';
    });
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.loadGame()).toBeNull();
    const reason = game.getLoadError();
    expect(reason).toMatch(/0\.0\.1/);

    renderTitle(game);
    expect(screen.getByRole('alert')).toHaveTextContent(LOAD_ERROR_TEXT);
    expect(screen.queryByText('Continue Game')).not.toBeInTheDocument();
  });

  it('a restore that throws shows the generic reason on the title screen instead of Continue', () => {
    writeValidSave();
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    vi.spyOn(game, 'restoreState').mockImplementation(() => {
      throw new TypeError('engine detail the player must not see');
    });

    expect(game.loadGame()).toBeNull();
    expect(game.getLoadError()).toBe('Save data could not be loaded');

    renderTitle(game);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(LOAD_ERROR_TEXT);
    expect(alert).not.toHaveTextContent('engine detail');
    expect(screen.queryByText('Continue Game')).not.toBeInTheDocument();
  });

  it('a save that fails validation is reported on the title screen instead of Continue', () => {
    writeValidSave((state) => {
      delete state.player;
    });
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.loadGame()).toBeNull();
    const reason = game.getLoadError();
    expect(reason).toMatch(/validation/i);

    renderTitle(game);
    expect(screen.getByRole('alert')).toHaveTextContent(LOAD_ERROR_TEXT);
    expect(screen.queryByText('Continue Game')).not.toBeInTheDocument();
  });
});
