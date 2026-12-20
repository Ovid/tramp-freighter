import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { TitleScreen } from '../../src/features/title-screen/TitleScreen';
import { createWrapper } from '../react-test-utils.jsx';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';
import { REJECTED_SAVE_KEY, SAVE_KEY } from '../../src/game/save-format.js';

/**
 * A save the game refuses is copied aside before anything can overwrite it,
 * so a check that wrongly refuses a good save costs the player nothing.
 *
 * Feature: save-load, load failure reporting
 */
describe('Rejected save copy', () => {
  /** @type {Record<string, string>} */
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

  const newGame = () => new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

  /** @param {(state: Record<string, any>) => void} mutate */
  function writeSave(mutate) {
    const state = JSON.parse(JSON.stringify(createRealGame().getState()));
    mutate(state);
    store[SAVE_KEY] = JSON.stringify(state);
  }

  it('keeps the refused bytes after a new game is written over the save', () => {
    store[SAVE_KEY] = '{not json';
    const game = newGame();

    expect(game.loadGame()).toBeNull();
    game.initNewGame();
    game.saveGame();

    expect(store[SAVE_KEY]).not.toBe('{not json');
    expect(store[REJECTED_SAVE_KEY]).toBe('{not json');
    expect(game.getRejectedSave()).toBe('{not json');
  });

  it('names the kind of each failure, and none once a save is written', () => {
    const kindAfterLoad = (/** @type {() => void} */ setUp, spy = false) => {
      setUp();
      const game = newGame();
      if (spy) {
        vi.spyOn(game, 'restoreState').mockImplementation(() => {
          throw new TypeError('engine detail');
        });
      }
      game.loadGame();
      return game;
    };

    const kinds = {
      corruptJson: kindAfterLoad(() => {
        store[SAVE_KEY] = '{not json';
      }).getLoadErrorKind(),
      noVersion: kindAfterLoad(() => {
        store[SAVE_KEY] = '{}';
      }).getLoadErrorKind(),
      oldVersion: kindAfterLoad(() =>
        writeSave((state) => {
          state.meta.version = '0.0.1';
        })
      ).getLoadErrorKind(),
      failsChecks: kindAfterLoad(() =>
        writeSave((state) => {
          delete state.player;
        })
      ).getLoadErrorKind(),
      restoreThrows: kindAfterLoad(
        () => writeSave(() => {}),
        true
      ).getLoadErrorKind(),
    };

    expect(kinds).toEqual({
      corruptJson: 'corrupted',
      noVersion: 'corrupted',
      oldVersion: 'incompatible',
      failsChecks: 'invalid',
      restoreThrows: 'unreadable',
    });

    store[SAVE_KEY] = '{not json';
    const game = newGame();
    game.loadGame();
    game.initNewGame();
    game.saveGame();
    expect(game.getLoadErrorKind()).toBeNull();
  });

  it('the title screen says what went wrong and offers the refused save as a download', () => {
    writeSave((state) => {
      state.meta.version = '0.0.1';
    });
    const refused = store[SAVE_KEY];
    const game = newGame();
    game.loadGame();
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(game),
    });

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(
      "It was saved by a version of the game this one can't read."
    );
    expect(document.body).toHaveTextContent(
      "A copy of the save that couldn't be loaded has been kept."
    );
    const link = screen.getByRole('link', { name: 'Download the saved game' });
    expect(link).toHaveAttribute('download');
    expect(link.getAttribute('href')).toBe(
      `data:application/json;charset=utf-8,${encodeURIComponent(refused)}`
    );
  });

  it('still offers the kept copy on a later boot, after a new game was saved', () => {
    store[SAVE_KEY] = '{not json';
    const firstBoot = newGame();
    firstBoot.loadGame();
    firstBoot.initNewGame();
    firstBoot.saveGame();

    const laterBoot = newGame();
    expect(laterBoot.loadGame()).not.toBeNull();
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(laterBoot),
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Download the saved game' })
    ).toHaveAttribute(
      'href',
      `data:application/json;charset=utf-8,${encodeURIComponent('{not json')}`
    );
  });

  // A lone surrogate can't be written as UTF-8, so encoding it into the link
  // throws, and the title screen it crashes is where the copy is discarded
  it('still offers a copy holding a lone surrogate, with the surrogate replaced', () => {
    store[REJECTED_SAVE_KEY] = '{\uD800 \uD83D\uDE80';
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(newGame()),
    });

    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      `data:application/json;charset=utf-8,${encodeURIComponent('{\uFFFD \uD83D\uDE80')}`
    );
    expect(
      screen.getByRole('button', { name: 'Discard the copy' })
    ).toBeInTheDocument();
  });

  it('lets the player discard the kept copy, after confirming', () => {
    store[REJECTED_SAVE_KEY] = '{not json';
    const game = newGame();
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(game),
    });

    fireEvent.click(screen.getByRole('button', { name: 'Discard the copy' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(store[REJECTED_SAVE_KEY]).toBe('{not json');

    fireEvent.click(screen.getByRole('button', { name: 'Discard the copy' }));
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(store[REJECTED_SAVE_KEY]).toBeUndefined();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  // The Discard button goes with the copy, so focus has nowhere to return to
  it('moves focus to the menu once the copy is discarded', () => {
    store[REJECTED_SAVE_KEY] = '{not json';
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(newGame()),
    });

    screen.getByRole('button', { name: 'Discard the copy' }).focus();
    fireEvent.click(screen.getByRole('button', { name: 'Discard the copy' }));
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));

    expect(screen.getByRole('button', { name: 'New Game' })).toHaveFocus();
  });

  it('offers no download, and no older copy, when storage is too full to keep one', () => {
    store[REJECTED_SAVE_KEY] = 'an older refused save';
    store[SAVE_KEY] = '{not json';
    vi.mocked(localStorage.setItem).mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    const game = newGame();
    game.loadGame();
    render(<TitleScreen onStartGame={vi.fn()} />, {
      wrapper: createWrapper(game),
    });

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(
      "The save file is damaged and can't be read."
    );
    expect(document.body).not.toHaveTextContent('has been kept');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(game.getRejectedSave()).toBeNull();
  });
});
