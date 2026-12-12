import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SAVE_KEY } from '@game/save-format.js';
import { createRealGame } from '../test-utils.js';

describe('saveGame writes immediately', () => {
  let game;
  let storage;

  beforeEach(() => {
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
    game = createRealGame();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('writes and returns true even straight after another write', () => {
    expect(game.saveGame()).toBe(true);

    game.updateShipName('Second Write');
    expect(game.saveGame()).toBe(true);

    expect(JSON.parse(storage[SAVE_KEY]).ship.name).toBe('Second Write');
  });
});
