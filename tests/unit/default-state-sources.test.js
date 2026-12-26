import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { addStateDefaults } from '@game/state/save-repairs.js';
import {
  applyMigrations,
  isVersionCompatible,
  migrateFromV4_1ToV5,
  MIGRATABLE_VERSIONS,
} from '@game/state/save-migrations.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { EVENT_NAMES } from '@game/event-names.js';
import { SAVE_FORMAT_VERSION } from '@game/save-format.js';
import { EVENT_STATE_MAP } from '@game/state/event-state-map.js';
import { createRealGame } from '../test-utils.js';

// New games, defaulted saves, and migrated saves must agree on the state
// shape, so a field added to one source cannot be forgotten in the others.

describe('default state sources agree', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function newGameMissions() {
    const game = createRealGame();
    return game.getState().missions;
  }

  it('addStateDefaults gives a save without missions the new-game shape', () => {
    const game = createRealGame();
    const saved = JSON.parse(JSON.stringify(game.getState()));
    delete saved.missions;

    expect(addStateDefaults(saved, STAR_DATA).missions).toEqual(
      newGameMissions()
    );
  });

  it('addStateDefaults marks the debt-cleared bonus given only for saves that cleared a debt', () => {
    const game = createRealGame();
    const saved = JSON.parse(JSON.stringify(game.getState()));
    delete saved.player.finance.debtClearedBonusGiven;
    const load = (debt, totalRepaid) => {
      const copy = JSON.parse(JSON.stringify(saved));
      copy.player.debt = debt;
      copy.player.finance.totalRepaid = totalRepaid;
      return addStateDefaults(copy, STAR_DATA).player.finance
        .debtClearedBonusGiven;
    };

    expect(load(0, 10000)).toBe(true);
    expect(load(5000, 5000)).toBe(false);
    expect(load(10000, 0)).toBe(false);
  });

  it('a load re-emits every synced event', () => {
    const game = createRealGame();
    const emitted = new Set();
    vi.spyOn(game, 'emit').mockImplementation((name) => emitted.add(name));

    game._emitAllStateEvents(game.getState());

    const missing = Object.keys(EVENT_STATE_MAP).filter(
      (name) => !emitted.has(name)
    );
    expect(missing).toEqual([]);
  });

  it('re-emitted dialogue and NPC payloads are copies, not live state', () => {
    const game = createRealGame();
    const received = {};
    game.subscribe(EVENT_NAMES.DIALOGUE_CHANGED, (d) => {
      received.dialogue = d;
    });
    game.subscribe(EVENT_NAMES.NPCS_CHANGED, (n) => {
      received.npcs = n;
    });

    game._emitAllStateEvents(game.getState());

    expect(received.dialogue).toEqual(game.getState().dialogue);
    expect(received.dialogue).not.toBe(game.getState().dialogue);
    expect(received.npcs).toEqual(game.getState().npcs);
    expect(received.npcs).not.toBe(game.getState().npcs);
  });

  it('every re-emitted object payload is a deep copy of its slice', () => {
    const game = createRealGame();
    game.state.ship.cargo = [{ good: 'grain', qty: 1, buyPrice: 5 }];
    const received = {};
    for (const name of Object.keys(EVENT_STATE_MAP)) {
      game.subscribe(name, (data) => {
        received[name] = data;
      });
    }

    game._emitAllStateEvents(game.state);

    for (const [name, extract] of Object.entries(EVENT_STATE_MAP)) {
      const live = extract(game.state);
      expect(received[name], name).toEqual(live);
      if (live !== null && typeof live === 'object') {
        expect(received[name], name).not.toBe(live);
      }
    }
    expect(received[EVENT_NAMES.CARGO_CHANGED][0]).not.toBe(
      game.state.ship.cargo[0]
    );
  });

  it('addStateDefaults fills mission fields an older save lacks and keeps the rest', () => {
    const game = createRealGame();
    const saved = JSON.parse(JSON.stringify(game.getState()));
    saved.missions.completed = ['m1'];
    delete saved.missions.completionHistory;
    delete saved.missions.pendingFailureNotices;

    const missions = addStateDefaults(saved, STAR_DATA).missions;

    expect(missions).toEqual({ ...newGameMissions(), completed: ['m1'] });
  });

  it('the v4.1 to v5 migration gives the new-game missions shape', () => {
    const result = migrateFromV4_1ToV5({ meta: { version: '4.1.0' } });

    expect(result.missions).toEqual(newGameMissions());
  });

  it('accepts exactly the current version and the versions the chain migrates', () => {
    for (const version of MIGRATABLE_VERSIONS) {
      expect(isVersionCompatible(version), version).toBe(true);
    }
    expect(MIGRATABLE_VERSIONS).toEqual([
      '1.0.0',
      '2.0.0',
      '2.1.0',
      '4.0.0',
      '4.1.0',
      '5.0.0',
      '6.0.0',
      '7.0.0',
    ]);
    expect(isVersionCompatible('toString')).toBe(false);
  });

  it('applyMigrations brings a v4.1 save to the current version', () => {
    const result = applyMigrations({ meta: { version: '4.1.0' } }, STAR_DATA);

    expect(result.meta.version).toBe(SAVE_FORMAT_VERSION);
  });
});
