import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { UI_CONFIG } from '../../src/game/constants';

// Pins what a later session sees, whichever lifecycle event triggers the
// flush and however the save is keyed. main.jsx boots the whole app on
// import, so the unload wiring is pinned at flushSave, which it calls.
describe('Persistence lifecycle safety net', () => {
  let storage;

  beforeEach(() => {
    vi.useFakeTimers();
    storage = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((k) => storage[k] ?? null),
      setItem: vi.fn((k, v) => {
        storage[k] = v;
      }),
      removeItem: vi.fn((k) => delete storage[k]),
      clear: vi.fn(() => (storage = {})),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function newTab() {
    return new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
  }

  function startedGame() {
    const game = newTab();
    game.initNewGame();
    game.saveGame();
    return game;
  }

  it('a pending change is written by flushSave before the debounce fires and a fresh load sees it', () => {
    const game = startedGame();

    game.updateShipName('Flushed');
    game.flushSave();

    const later = newTab();
    expect(later.loadGame()).not.toBeNull();
    expect(later.getShip().name).toBe('Flushed');
  });

  it('flushSave with nothing pending writes nothing', () => {
    const game = startedGame();
    vi.advanceTimersByTime(UI_CONFIG.MARK_DIRTY_DEBOUNCE_MS + 1);
    localStorage.setItem.mockClear();

    game.flushSave();

    expect(localStorage.setItem).not.toHaveBeenCalled();
  });

  it('flushSave after the debounce already wrote writes nothing more', () => {
    const game = startedGame();
    game.updateShipName('Settled');
    vi.advanceTimersByTime(UI_CONFIG.MARK_DIRTY_DEBOUNCE_MS + 1);
    localStorage.setItem.mockClear();

    game.flushSave();

    expect(localStorage.setItem).not.toHaveBeenCalled();
    const later = newTab();
    later.loadGame();
    expect(later.getShip().name).toBe('Settled');
  });

  it("one tab's debounced save is what a second tab loads", () => {
    const first = startedGame();
    first.updateShipName('Shared Hull');
    vi.advanceTimersByTime(UI_CONFIG.MARK_DIRTY_DEBOUNCE_MS + 1);

    const second = newTab();
    expect(second.loadGame()).not.toBeNull();
    expect(second.getShip().name).toBe('Shared Hull');
    expect(second.getLoadError()).toBeNull();
  });

  it("one tab's explicit save is what a second tab loads", () => {
    const first = startedGame();
    first.updateShipName('Written Now');
    first.saveGame();

    const second = newTab();
    expect(second.loadGame()).not.toBeNull();
    expect(second.getShip().name).toBe('Written Now');
  });
});
