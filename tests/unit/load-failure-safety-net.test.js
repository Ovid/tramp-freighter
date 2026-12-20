import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data.js';
import { SAVE_KEY } from '../../src/game/save-format.js';
import { createRealGame } from '../test-utils.js';

/**
 * Pins the load-path behaviour that must survive any rework of how load
 * failures are surfaced: a rejected save is never written over by the load
 * itself, and a good save still loads intact.
 *
 * Feature: save-load
 */
describe('Load failure safety net', () => {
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
      clear: vi.fn(() => {
        store = {};
      }),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function validSaveJson() {
    const temp = createRealGame();
    const state = temp.state;
    state.player.credits = 4321;
    state.player.daysElapsed = 17;
    return JSON.stringify(state);
  }

  const rejectedSaves = {
    'unparseable JSON': () => '{not json',
    'incompatible version': () => {
      const state = JSON.parse(validSaveJson());
      state.meta.version = '0.0.1';
      return JSON.stringify(state);
    },
    'failed structure validation': () => {
      const state = JSON.parse(validSaveJson());
      delete state.player;
      return JSON.stringify(state);
    },
    'a null element in the cargo hold': () => {
      const state = JSON.parse(validSaveJson());
      state.ship.cargo = [null];
      return JSON.stringify(state);
    },
    'a null element in the hidden hold': () => {
      const state = JSON.parse(validSaveJson());
      state.ship.hiddenCargo = [null];
      return JSON.stringify(state);
    },
    'a null NPC record': () => {
      const state = JSON.parse(validSaveJson());
      state.npcs = { test_npc: null };
      return JSON.stringify(state);
    },
    'a null NPC record in a version 4.0.0 save': () => {
      const state = JSON.parse(validSaveJson());
      state.meta.version = '4.0.0';
      state.npcs = { test_npc: null };
      return JSON.stringify(state);
    },
    'a null element in NPC storage': () => {
      const state = JSON.parse(validSaveJson());
      state.npcs = {
        test_npc: {
          rep: 0,
          lastInteraction: 0,
          flags: [],
          interactions: 0,
          storedCargo: [null],
        },
      };
      return JSON.stringify(state);
    },
  };

  for (const [label, makeSave] of Object.entries(rejectedSaves)) {
    it(`loadGame returns null and leaves the stored save untouched for ${label}`, () => {
      const raw = makeSave();
      store[SAVE_KEY] = raw;
      const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

      const result = game.loadGame();

      expect(result).toBeNull();
      expect(localStorage.setItem).not.toHaveBeenCalledWith(
        SAVE_KEY,
        expect.anything()
      );
      expect(store[SAVE_KEY]).toBe(raw);
    });
  }

  // A TypeError caught by loadGame would also return null, so pin the reason
  const namedReasons = {
    'a null element in the hidden hold': 'ship.hiddenCargo[0] is not an object',
    'a null element in NPC storage':
      'npcs.test_npc.storedCargo[0] is not an object',
  };

  for (const [label, reason] of Object.entries(namedReasons)) {
    it(`loadGame names the failed check for ${label}`, () => {
      store[SAVE_KEY] = rejectedSaves[label]();
      const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

      game.loadGame();

      expect(game.getLoadError()).toContain(reason);
    });
  }

  it('loadGame restores a valid save with its values intact', () => {
    store[SAVE_KEY] = validSaveJson();
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    const result = game.loadGame();

    expect(result).not.toBeNull();
    expect(game.state.player.credits).toBe(4321);
    expect(game.state.player.daysElapsed).toBe(17);
  });

  it('loadGame keeps well-formed hidden-hold and NPC-stored stacks intact', () => {
    const stack = {
      good: 'grain',
      qty: 3,
      buyPrice: 10,
      buySystem: 0,
      buyDate: 0,
    };
    const state = JSON.parse(validSaveJson());
    state.ship.hiddenCargo = [{ ...stack }];
    state.npcs = {
      test_npc: {
        rep: 0,
        lastInteraction: 0,
        flags: [],
        interactions: 0,
        storedCargo: [{ ...stack, qty: 4 }],
      },
    };
    store[SAVE_KEY] = JSON.stringify(state);
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    const result = game.loadGame();

    expect(result).not.toBeNull();
    expect(game.state.ship.hiddenCargo).toEqual([stack]);
    expect(game.state.npcs.test_npc.storedCargo).toEqual([
      { ...stack, qty: 4 },
    ]);
  });

  it('hasSavedGame is true for a valid save and false with no save', () => {
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
    expect(game.hasSavedGame()).toBe(false);

    store[SAVE_KEY] = validSaveJson();
    expect(game.hasSavedGame()).toBe(true);
  });
});
