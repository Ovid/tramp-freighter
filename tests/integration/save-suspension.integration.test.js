import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { MARK_DIRTY_DEBOUNCE_MS } from '../../src/game/save-format.js';

describe('Save suspension when another tab takes the save', () => {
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
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function startedTab() {
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    game.initNewGame();
    game.saveGame();
    return game;
  }

  it("a suspended tab never overwrites the other tab's save", () => {
    const first = startedTab();
    const second = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    second.loadGame();
    second.updateShipName('Second Tab');
    second.saveGame();

    first.suspendSaves();
    first.updateShipName('First Tab');
    vi.advanceTimersByTime(MARK_DIRTY_DEBOUNCE_MS + 1);
    first.flushSave();
    expect(first.saveGame()).toBe(false);

    const later = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    later.loadGame();
    expect(later.getShip().name).toBe('Second Tab');
  });

  it('suspending announces it once, with a message for the player', () => {
    const game = startedTab();
    const listener = vi.fn();
    game.subscribe(EVENT_NAMES.SAVES_SUSPENDED, listener);

    game.suspendSaves();
    game.suspendSaves();

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0][0].message).toMatch(/another tab/i);
  });

  // The storage event can arrive while the page boots, before the UI listens
  it('a change dropped after suspension announces it again', () => {
    const game = startedTab();
    game.suspendSaves();
    const listener = vi.fn();
    game.subscribe(EVENT_NAMES.SAVES_SUSPENDED, listener);

    game.updateShipName('Unsaved');

    expect(listener).toHaveBeenCalled();
    expect(listener.mock.calls[0][0].message).toMatch(/another tab/i);
  });
});
