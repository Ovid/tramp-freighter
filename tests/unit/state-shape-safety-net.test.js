import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import {
  isVersionCompatible,
  migrateFromV4_1ToV5,
} from '@game/state/save-migrations.js';
import { addStateDefaults } from '@game/state/save-repairs.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { SAVE_FORMAT_VERSION } from '@game/save-format.js';
import { EVENT_STATE_MAP } from '@game/state/event-state-map.js';
import { createRealGame } from '../test-utils.js';

// Pins the behaviour that the default state shape, the load-time re-emit and
// the save-version chain must keep while their hand-maintained copies are
// consolidated.

const EMPTY_MISSIONS = {
  active: [],
  completed: [],
  failed: [],
  board: [],
  boardLastRefresh: 0,
  pendingFailureNotices: [],
};

// Every synced event, so an event added to EVENT_STATE_MAP gets its payload
// checked without editing this list.
const REEMITTED_EVENTS = Object.keys(EVENT_STATE_MAP);

function recordEmits(game) {
  const received = {};
  for (const name of REEMITTED_EVENTS) {
    game.subscribe(name, (data) => {
      received[name] = data;
    });
  }
  return received;
}

describe('state shape safety net', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('save version compatibility', () => {
    it.each(['1.0.0', '2.0.0', '2.1.0', '4.0.0', '4.1.0', SAVE_FORMAT_VERSION])(
      'accepts %s',
      (version) => {
        expect(isVersionCompatible(version)).toBe(true);
      }
    );

    it.each([
      '0.9.0',
      '3.0.0',
      '4.2.0',
      '5.0.1',
      '6.0.1',
      '8.0.0',
      '',
      undefined,
    ])('rejects %s', (version) => {
      expect(isVersionCompatible(version)).toBe(false);
    });
  });

  describe('default missions shape', () => {
    it('addStateDefaults gives a save without missions empty mission lists', () => {
      const game = createRealGame();
      const saved = JSON.parse(JSON.stringify(game.getState()));
      delete saved.missions;

      const result = addStateDefaults(saved, STAR_DATA);

      expect(result.missions).toMatchObject(EMPTY_MISSIONS);
    });

    it('the v4.1 to v5 migration gives a save without missions empty mission lists', () => {
      const result = migrateFromV4_1ToV5({ meta: { version: '4.1.0' } });

      expect(result.meta.version).toBe('5.0.0');
      expect(result.missions).toMatchObject({
        active: [],
        completed: [],
        failed: [],
        board: [],
        boardLastRefresh: 0,
      });
    });

    it('a new game starts with empty mission lists', () => {
      const game = createRealGame();

      expect(game.getState().missions).toMatchObject({
        ...EMPTY_MISSIONS,
        completionHistory: [],
      });
    });
  });

  describe('state re-emit', () => {
    it('a new game emits every synced event with the installed state value', () => {
      const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
      const received = recordEmits(game);

      game.initNewGame();

      const state = game.getState();
      for (const name of REEMITTED_EVENTS) {
        expect(received, name).toHaveProperty([name]);
        expect(received[name], name).toEqual(EVENT_STATE_MAP[name](state));
      }
    });

    it('a load emits every synced event with the loaded state value', () => {
      const source = createRealGame();
      const saved = JSON.parse(JSON.stringify(source.getState()));
      saved.player.credits = 1234;
      saved.player.daysElapsed = 42;
      saved.ship.fuel = 37;

      const game = createRealGame();
      const received = recordEmits(game);

      const result = game.restoreState(saved);

      expect(result.success).toBe(true);
      const state = game.getState();
      for (const name of REEMITTED_EVENTS) {
        expect(received, name).toHaveProperty([name]);
        expect(received[name], name).toEqual(EVENT_STATE_MAP[name](state));
      }
      expect(received[EVENT_NAMES.CREDITS_CHANGED]).toBe(1234);
      expect(received[EVENT_NAMES.TIME_CHANGED]).toBe(42);
      expect(received[EVENT_NAMES.FUEL_CHANGED]).toBe(37);
    });

    // The saved tank size is a cache; the upgrades decide it
    it('a load emits the tank size its upgrades give, not the saved one', () => {
      const source = createRealGame();
      const baseCapacity = source.getState().ship.fuelCapacity;
      const saved = JSON.parse(JSON.stringify(source.getState()));
      saved.ship.upgrades = ['extended_tank'];
      saved.ship.fuelCapacity = baseCapacity;

      const game = createRealGame();
      const received = recordEmits(game);

      expect(game.restoreState(saved).success).toBe(true);
      const expected = game.getFuelCapacity();
      expect(expected).toBeGreaterThan(baseCapacity);
      expect(received[EVENT_NAMES.FUEL_CAPACITY_CHANGED]).toBe(expected);
      expect(game.getState().ship.fuelCapacity).toBe(expected);
    });
  });
});
