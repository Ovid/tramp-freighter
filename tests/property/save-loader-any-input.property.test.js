import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';
import { TradingSystem } from '@game/game-trading.js';
import { checkSave } from '@game/state/save-structure.js';
import { MIGRATABLE_VERSIONS } from '@game/state/save-migrations.js';
import { SAVE_FORMAT_VERSION, SAVE_KEY } from '@game/save-format.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { createRealGame } from '../test-utils.js';

/**
 * Validates: docs/plans/2026-02-24-restore-state-design.md#any-stored-data-loads-as-a-valid-game-or-is-refused
 */

const RUNS = { numRuns: 100 };

let store;

function freshGame() {
  return new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
}

/** @returns {string[][]} Every key path in a JSON value, parents first */
function pathsOf(value, prefix = []) {
  if (value === null || typeof value !== 'object') return [];
  return Object.keys(value).flatMap((key) => [
    [...prefix, key],
    ...pathsOf(value[key], [...prefix, key]),
  ]);
}

function setAt(root, path, replacement) {
  const copy = structuredClone(root);
  let node = copy;
  for (const key of path.slice(0, -1)) node = node[key];
  const last = path[path.length - 1];
  if (replacement === undefined) delete node[last];
  else node[last] = replacement;
  return copy;
}

/**
 * Returns true when raw text stored as the save is either refused and left as
 * it was, or loads as a state that passes the save checks and that the game
 * can play from.
 */
function loadsSafely(raw) {
  store = { [SAVE_KEY]: raw };
  const game = freshGame();
  const state = game.loadGame();
  if (store[SAVE_KEY] !== raw) return false;
  if (state === null) return true;
  // JSON, not structuredClone: the state is a read-only Proxy
  if (!checkSave(JSON.parse(JSON.stringify(state)), STAR_DATA).valid)
    return false;
  game.getCurrentSystem();
  game.getPlayer();
  game.getShip();
  // Loading again fills in the prices from the events and market conditions
  const prices = Object.values(
    TradingSystem.calculateSystemPrices(
      SOL,
      game.getDaysElapsed(),
      game.getActiveEvents(),
      game.getState().world.marketConditions
    )
  );
  return prices.every(Number.isFinite);
}

const SOL = STAR_DATA.find((s) => s.id === SOL_SYSTEM_ID);

describe('the save loader on any stored data', () => {
  let validSave;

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
    if (!validSave) {
      validSave = JSON.parse(JSON.stringify(createRealGame().state));
      // A new game has neither yet, which would leave nothing inside them to
      // replace
      validSave.world.marketConditions = { [SOL.id]: { grain: 5 } };
      validSave.world.activeEvents = [
        {
          id: 'event_1',
          type: 'mining_strike',
          systemId: SOL.id,
          startDay: 0,
          endDay: 9,
          modifiers: { ore: 1.5 },
        },
      ];
    }
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('a valid save still loads', () => {
    expect(loadsSafely(JSON.stringify(validSave))).toBe(true);
    store = { [SAVE_KEY]: JSON.stringify(validSave) };
    expect(freshGame().loadGame()).not.toBeNull();
  });

  it('arbitrary text never throws and never changes the stored save', () => {
    fc.assert(
      fc.property(fc.string(), (raw) => loadsSafely(raw)),
      RUNS
    );
  });

  it('arbitrary JSON never throws and never changes the stored save', () => {
    fc.assert(
      fc.property(fc.jsonValue(), (value) =>
        loadsSafely(JSON.stringify(value))
      ),
      RUNS
    );
  });

  it('a valid save with one field replaced or removed, at any version, loads or is refused cleanly', () => {
    // Each run sets the version itself, so neither it nor meta is replaced
    const paths = pathsOf(validSave).filter(
      (path) => !['meta', 'meta.version'].includes(path.join('.'))
    );
    fc.assert(
      fc.property(
        fc.constantFrom(...paths),
        fc.option(fc.jsonValue(), { nil: undefined }),
        fc.constantFrom(SAVE_FORMAT_VERSION, ...MIGRATABLE_VERSIONS),
        (path, replacement, version) => {
          const mutated = setAt(validSave, path, replacement);
          mutated.meta.version = version;
          return loadsSafely(JSON.stringify(mutated));
        }
      ),
      RUNS
    );
  });
});
