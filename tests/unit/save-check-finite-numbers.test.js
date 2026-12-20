import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { SAVE_KEY } from '@game/save-format.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';

// JSON reads 1e999 as Infinity but writes Infinity as null, so a number like
// that would load, then turn the save unloadable on the next write. The load
// refuses it instead and leaves the stored text as it was.

let store;

function load(raw) {
  store = { [SAVE_KEY]: raw };
  return new GameCoordinator(STAR_DATA, WORMHOLE_DATA).loadGame();
}

function saveJson() {
  return JSON.parse(JSON.stringify(createRealGame().state));
}

describe('a saved number JSON cannot write back', () => {
  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', {
      getItem: (key) => (key in store ? store[key] : null),
      setItem: (key, value) => {
        store[key] = value;
      },
      removeItem: (key) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      },
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it.each(['credits', 'debt', 'daysElapsed'])(
    'refuses player.%s stored as 1e999 and keeps the save',
    (field) => {
      const save = saveJson();
      const raw = JSON.stringify(save).replace(
        `"${field}":${save.player[field]}`,
        `"${field}":1e999`
      );
      expect(raw).toContain('1e999');

      expect(load(raw)).toBeNull();
      expect(store[SAVE_KEY]).toBe(raw);
    }
  );

  it.each(['hull', 'engine', 'lifeSupport'])(
    'refuses ship.%s stored as 1e999 and keeps the save',
    (field) => {
      const save = saveJson();
      const raw = JSON.stringify(save).replace(
        `"${field}":${save.ship[field]}`,
        `"${field}":1e999`
      );
      expect(raw).toContain('1e999');

      expect(load(raw)).toBeNull();
      expect(store[SAVE_KEY]).toBe(raw);
    }
  );

  it('refuses an old save whose credit conversion overflows, and keeps it', () => {
    const save = saveJson();
    save.meta.version = '2.1.0';
    save.player.finance.lastCheckpointRepaid = Number.MAX_VALUE / 2;
    const raw = JSON.stringify(save);

    expect(load(raw)).toBeNull();
    expect(store[SAVE_KEY]).toBe(raw);
  });

  it('still loads the same save with ordinary numbers', () => {
    expect(load(JSON.stringify(saveJson()))).not.toBeNull();
  });
});
