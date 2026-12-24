import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { SAVE_KEY } from '@game/save-format.js';
import { FACTION_CONFIG } from '@game/constants/danger.js';
import { INTELLIGENCE_CONFIG } from '@game/constants/economy.js';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { SHIP_CONFIG } from '@game/constants/ship.js';

// Pins what a current-version save that lacks one defaulted field loads as,
// field by field, so the defaults can move without changing what loads.

const FULL = SHIP_CONFIG.CONDITION_BOUNDS.MAX;

const ALL_FACTIONS_INITIAL = Object.fromEntries(
  FACTION_CONFIG.FACTIONS.map((f) => [f, FACTION_CONFIG.INITIAL])
);

const NO_DANGER = {
  piratesFought: 0,
  piratesNegotiated: 0,
  civiliansSaved: 0,
  civiliansLooted: 0,
  inspectionsPassed: 0,
  inspectionsBribed: 0,
  inspectionsFled: 0,
};

const NO_NARRATIVE = {
  fired: [],
  cooldowns: {},
  flags: {},
  dockedSystems: [],
  pending: [],
};

/** Each row: path of the field to drop, and what it must load as. */
const FIELD_DEFAULTS = [
  ['meta.seed', ''],
  ['ship.hull', FULL],
  ['ship.engine', FULL],
  ['ship.lifeSupport', FULL],
  ['ship.quirks', []],
  ['ship.upgrades', []],
  ['ship.hiddenCargo', []],
  ['ship.hiddenCargoCapacity', 0],
  ['ship.fuelCapacity', SHIP_CONFIG.FUEL_CAPACITY],
  ['world.activeEvents', []],
  ['world.marketConditions', {}],
  ['world.dangerFlags', NO_DANGER],
  ['world.openEncounter', null],
  ['world.narrativeEvents', NO_NARRATIVE],
  ['npcs', {}],
  ['player.karma', 0],
  ['player.factions', ALL_FACTIONS_INITIAL],
  ['player.finance.lastBorrowDay', null],
  ['player.finance.lienRate', COLE_DEBT_CONFIG.STARTING_LIEN_RATE],
  ['player.pendingArrival', false],
];

function newGame() {
  return new GameCoordinator(STAR_DATA, WORMHOLE_DATA);
}

function freshSave() {
  const game = newGame();
  game.initNewGame();
  return structuredClone(game.state);
}

function dropPath(obj, path) {
  const keys = path.split('.');
  const last = keys.pop();
  const parent = keys.reduce((o, k) => o[k], obj);
  delete parent[last];
}

function readPath(obj, path) {
  return path.split('.').reduce((o, k) => o?.[k], obj);
}

function loadFromDisk(save) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  const game = newGame();
  const loaded = game.loadGame();
  return { game, loaded };
}

describe('save field defaults', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it.each(FIELD_DEFAULTS)(
    'a save without %s loads it as the default',
    (path, expected) => {
      const save = freshSave();
      dropPath(save, path);

      const { game, loaded } = loadFromDisk(save);

      expect(game.getLoadError()).toBeNull();
      expect(readPath(loaded, path)).toEqual(expected);
    }
  );

  it('a save without price knowledge knows the current system as visited', () => {
    const save = freshSave();
    delete save.world.priceKnowledge;

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    const here = loaded.world.priceKnowledge[save.player.currentSystem];
    expect(here.source).toBe(INTELLIGENCE_CONFIG.SOURCES.VISITED);
    expect(here.lastVisit).toBe(0);
    expect(Object.keys(here.prices).sort()).toEqual(
      Object.keys(save.world.currentSystemPrices).sort()
    );
  });

  it('a price knowledge entry without a source loads as visited', () => {
    const save = freshSave();
    const here = save.world.priceKnowledge[save.player.currentSystem];
    delete here.source;

    const { loaded } = loadFromDisk(save);

    expect(loaded.world.priceKnowledge[save.player.currentSystem].source).toBe(
      INTELLIGENCE_CONFIG.SOURCES.VISITED
    );
  });

  it('a save without debtClearedBonusGiven and an open debt has not had the bonus', () => {
    const save = freshSave();
    delete save.player.finance.debtClearedBonusGiven;

    const { loaded } = loadFromDisk(save);

    expect(loaded.player.finance.debtClearedBonusGiven).toBe(false);
  });

  it('a save without a dialogue section loads with no conversation open', () => {
    const save = freshSave();
    const fresh = structuredClone(save.dialogue);
    delete save.dialogue;

    const { game, loaded } = loadFromDisk(save);

    expect(game.getLoadError()).toBeNull();
    expect(loaded.dialogue).toEqual(fresh);
  });
});
