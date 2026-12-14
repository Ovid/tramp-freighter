import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { SAVE_KEY } from '../../src/game/save-format.js';
import { createRealGame } from '../test-utils.js';

// The title screen reads the load error during render, so a failed load
// must announce itself or the screen keeps showing Continue.
describe('loadGame announces a failed load', () => {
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
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function writeValidSave(mutate = () => {}) {
    const writer = createRealGame({ seed: 'load-failed' });
    const state = JSON.parse(JSON.stringify(writer.getState()));
    mutate(state);
    store[SAVE_KEY] = JSON.stringify(state);
  }

  function loadAndListen(game) {
    const heard = vi.fn();
    game.subscribe(EVENT_NAMES.LOAD_FAILED, heard);
    game.loadGame();
    return heard;
  }

  it('on corrupt data', () => {
    store[SAVE_KEY] = '{not json';
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loadAndListen(game)).toHaveBeenCalledWith({
      message: game.getLoadError(),
    });
  });

  it('when validation refuses the save', () => {
    writeValidSave((state) => {
      state.meta.version = '0.0.1';
    });
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loadAndListen(game)).toHaveBeenCalledWith({
      message: game.getLoadError(),
    });
  });

  it('when the restore throws', () => {
    writeValidSave();
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    vi.spyOn(game, 'restoreState').mockImplementation(() => {
      throw new TypeError('boom');
    });
    expect(loadAndListen(game)).toHaveBeenCalledWith({
      message: 'Save data could not be loaded',
    });
  });

  it('with a null message when there is no save', () => {
    const empty = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loadAndListen(empty)).toHaveBeenCalledWith({ message: null });
    expect(empty.getLoadError()).toBeNull();
  });

  it('not when the load succeeds', () => {
    writeValidSave();
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(loadAndListen(game)).not.toHaveBeenCalled();
  });
});
