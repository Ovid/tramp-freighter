import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  validateStateStructure,
  findStructureProblem,
} from '@game/state/save-structure.js';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { getLocale, setLocale } from '@i18n/index.js';
import ES from '@i18n/locales/es/index.js';
import { createRealGame } from '../test-utils.js';

/**
 * Pins every rejection path of validateStateStructure, so a rework of how
 * the validator reports which check failed cannot drop or loosen one.
 */

function validSave() {
  const state = JSON.parse(JSON.stringify(createRealGame().state));
  state.ship.cargo = [
    {
      good: 'grain',
      qty: 3,
      buyPrice: 10,
      buySystem: 0,
      buyDate: 0,
    },
  ];
  state.npcs = {
    test_npc: { rep: 0, lastInteraction: 0, flags: [], interactions: 0 },
  };
  state.world.priceKnowledge = { 0: { lastVisit: 0, prices: {} } };
  state.world.dangerFlags = { piratesFought: 0 };
  // The null is what a save holds for a surplus that became NaN
  state.world.marketConditions = { 0: { grain: 5, ore: null } };
  state.world.activeEvents = [
    {
      id: 'event_1',
      type: 'mining_strike',
      systemId: 0,
      startDay: 0,
      endDay: 9,
      modifiers: { ore: 1.5 },
    },
  ];
  state.player.factions = { civilians: 0 };
  return state;
}

/** @type {Record<string, (s: any) => void>} */
const breakers = {
  'player missing': (s) => delete s.player,
  'player.credits not a number': (s) => (s.player.credits = '5'),
  'player.debt not a number': (s) => (s.player.debt = '5'),
  'player.currentSystem not a number': (s) => (s.player.currentSystem = '0'),
  'player.daysElapsed not a number': (s) => (s.player.daysElapsed = '0'),
  // Every price calculation throws on one
  'player.daysElapsed negative': (s) => (s.player.daysElapsed = -1),
  'player.karma not a number': (s) => (s.player.karma = '0'),
  'player.factions null': (s) => (s.player.factions = null),
  'player.factions value not a number': (s) =>
    (s.player.factions.civilians = '0'),
  'ship missing': (s) => delete s.ship,
  'ship.name not a string': (s) => (s.ship.name = 5),
  'ship.fuel not a number': (s) => (s.ship.fuel = '5'),
  'ship.cargoCapacity not a number': (s) => (s.ship.cargoCapacity = '5'),
  'ship.cargo not an array': (s) => (s.ship.cargo = {}),
  'ship.quirks not an array': (s) => (s.ship.quirks = {}),
  'ship.upgrades not an array': (s) => (s.ship.upgrades = {}),
  'ship.hiddenCargo not an array': (s) => (s.ship.hiddenCargo = {}),
  'ship.hiddenCargoCapacity not a number': (s) =>
    (s.ship.hiddenCargoCapacity = '5'),
  'ship.hull not a number': (s) => (s.ship.hull = '5'),
  'ship.engine not a number': (s) => (s.ship.engine = '5'),
  'ship.lifeSupport not a number': (s) => (s.ship.lifeSupport = '5'),
  'cargo stack without good': (s) => delete s.ship.cargo[0].good,
  'cargo stack qty not a number': (s) => (s.ship.cargo[0].qty = '3'),
  'cargo stack qty negative': (s) => (s.ship.cargo[0].qty = -1),
  'cargo stack without a price': (s) => delete s.ship.cargo[0].buyPrice,
  // The rename keeps a present buyPrice, so a numeric old price cannot cover it
  'cargo stack buyPrice not a number beside a numeric purchasePrice': (s) => {
    s.ship.cargo[0].buyPrice = 'x';
    s.ship.cargo[0].purchasePrice = 10;
  },
  'cargo stack buySystem not a number': (s) =>
    (s.ship.cargo[0].buySystem = '0'),
  'cargo stack purchaseSystem not a number': (s) =>
    (s.ship.cargo[0].purchaseSystem = '0'),
  'cargo stack salvaged not true': (s) => (s.ship.cargo[0].salvaged = 'yes'),
  'cargo stack buyDate not a number': (s) => (s.ship.cargo[0].buyDate = '0'),
  'cargo stack purchaseDay not a number': (s) =>
    (s.ship.cargo[0].purchaseDay = '0'),
  'cargo stack missionId not a string': (s) => (s.ship.cargo[0].missionId = 7),
  'world missing': (s) => delete s.world,
  'world.visitedSystems not an array': (s) => (s.world.visitedSystems = {}),
  'world.dangerFlags null': (s) => (s.world.dangerFlags = null),
  'world.dangerFlags value not a number': (s) =>
    (s.world.dangerFlags.piratesFought = '0'),
  'world.openEncounter malformed': (s) => (s.world.openEncounter = {}),
  'world.priceKnowledge not an object': (s) =>
    (s.world.priceKnowledge = 'none'),
  'priceKnowledge entry null': (s) => (s.world.priceKnowledge[0] = null),
  'priceKnowledge entry lastVisit not a number': (s) =>
    (s.world.priceKnowledge[0].lastVisit = '0'),
  'priceKnowledge entry prices not an object': (s) =>
    (s.world.priceKnowledge[0].prices = 'none'),
  'world.activeEvents not an array': (s) => (s.world.activeEvents = {}),
  'world.marketConditions not an object': (s) =>
    (s.world.marketConditions = []),
  'meta.timestamp not a number': (s) => (s.meta.timestamp = '0'),
  'npcs null': (s) => (s.npcs = null),
  'npc entry null': (s) => (s.npcs.test_npc = null),
  'npc rep not a number': (s) => (s.npcs.test_npc.rep = '0'),
  'npc lastInteraction not a number': (s) =>
    (s.npcs.test_npc.lastInteraction = '0'),
  'npc flags not an array': (s) => (s.npcs.test_npc.flags = {}),
  'npc interactions not a number': (s) => (s.npcs.test_npc.interactions = '0'),
  'missions malformed': (s) => (s.missions = 5),
  'stats malformed': (s) => (s.stats = 5),
  'quests malformed': (s) => (s.quests = 5),
  'achievements not a plain object': (s) => (s.achievements = []),
  'preferences malformed': (s) => (s.preferences = 5),
  'player.finance malformed': (s) => (s.player.finance = 5),
  'meta.seed not a string': (s) => (s.meta.seed = 5),
};

// Checks that restoreState answers before the validator runs
const checkedBeforeValidation = {
  'meta missing': (s) => delete s.meta,
  'meta.version not a string': (s) => (s.meta.version = 6),
};

describe('validateStateStructure rejection paths', () => {
  afterEach(() => vi.restoreAllMocks());

  it('accepts the unbroken base save', () => {
    expect(validateStateStructure(validSave())).toBe(true);
  });

  it('rejects a null state', () => {
    expect(validateStateStructure(null)).toBe(false);
  });

  const all = { ...breakers, ...checkedBeforeValidation };
  for (const [label, breakIt] of Object.entries(all)) {
    it(`rejects ${label}`, () => {
      const state = validSave();
      breakIt(state);
      expect(validateStateStructure(state)).toBe(false);
    });
  }

  for (const [label, breakIt] of Object.entries(breakers)) {
    it(`restoreState refuses a save with ${label} as a structure failure`, () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const state = validSave();
      breakIt(state);
      const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

      const result = game.restoreState(state);

      expect(result.success).toBe(false);
      expect(result.reason).toContain('Save data failed structure validation');
    });
  }
});

describe('findStructureProblem names the check that failed', () => {
  it('finds no problem in the unbroken base save', () => {
    expect(findStructureProblem(validSave())).toBeNull();
  });

  it('gives every broken check its own reason', () => {
    const all = { ...breakers, ...checkedBeforeValidation };
    const reasons = Object.entries(all).map(([label, breakIt]) => {
      const state = validSave();
      breakIt(state);
      const reason = findStructureProblem(state);
      expect(reason, label).toEqual(expect.any(String));
      return reason;
    });

    expect(new Set(reasons).size).toBe(reasons.length);
  });
});

describe('a saved stack quantity must be a whole number of units', () => {
  // Infinity is what JSON.parse makes of 1e999
  for (const qty of [1.5, Infinity]) {
    it(`rejects qty ${qty}`, () => {
      const state = validSave();
      state.ship.cargo[0].qty = qty;

      expect(findStructureProblem(state)).toBe(
        'ship.cargo[0].qty is not a whole number of units'
      );
    });
  }
});

describe('a saved stack holds a good the game can name', () => {
  it('rejects a good in a list, which reads as its name in a message key', () => {
    const state = validSave();
    state.ship.cargo[0].good = [state.ship.cargo[0].good];

    expect(findStructureProblem(state)).toMatch(/^ship\.cargo\[0\]\.good /);
  });

  it('rejects an unknown good', () => {
    const state = validSave();
    state.ship.cargo[0].good = 'moon_cheese';

    expect(findStructureProblem(state)).toBe(
      'ship.cargo[0].good moon_cheese is not a known good'
    );
  });
});

describe('restoreState says which structure check failed', () => {
  afterEach(() => vi.restoreAllMocks());

  it('names the failed field', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const state = validSave();
    state.player.factions.civilians = '0';
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.restoreState(state).reason).toBe(
      'Save data failed structure validation: player.factions.civilians is not a number'
    );
  });

  it('names a current system missing from the star map', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const state = validSave();
    state.player.currentSystem = 999;
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.restoreState(state).reason).toBe(
      'Save data failed structure validation: current system 999 is not in the star map'
    );
  });

  // The Cargo Manifest names the origin, and throws on a star it lacks
  it.each([
    ['cargo', 'buySystem'],
    ['hiddenCargo', 'buySystem'],
    ['cargo', 'purchaseSystem'],
  ])('names a %s origin (%s) missing from the star map', (hold, field) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const state = validSave();
    const stack = { ...state.ship.cargo[0] };
    delete stack.buySystem;
    stack[field] = 999;
    state.ship.cargo = [];
    state.ship.hiddenCargo = [];
    state.ship[hold] = [stack];
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.restoreState(state).reason).toBe(
      'Save data failed structure validation: cargo origin 999 is not in the star map'
    );
  });

  // Retrieved cargo lands in the hold, where the Manifest names its origin
  it('names an NPC-stored cargo origin missing from the star map', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const state = validSave();
    state.npcs.test_npc.storedCargo = [
      { ...state.ship.cargo[0], buySystem: 999 },
    ];
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.restoreState(state).reason).toBe(
      'Save data failed structure validation: cargo origin 999 is not in the star map'
    );
  });

  // The favor offer names its destination, and throws on a star it lacks
  it('names a pending favor destination missing from the star map', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const state = validSave();
    const mission = createRealGame().debtManager.generateFavorMission();
    mission.destination.systemId = 999;
    state.player.finance.pendingFavor = { mission, mandatory: false };
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.restoreState(state).reason).toBe(
      'Save data failed structure validation: favor destination 999 is not in the star map'
    );
  });
});

// Accepting the favor makes its passenger one the next trip reads
it('a pending favor whose passenger has no satisfactionWeights is rejected', () => {
  const state = validSave();
  const { debtManager } = createRealGame();
  const mission = debtManager.generateFavorMission();
  mission.passenger = { type: 'business', satisfaction: 50 };
  state.player.finance.pendingFavor = { mission, mandatory: false };

  expect(findStructureProblem(state)).toBe('player.finance is malformed');

  mission.passenger.satisfactionWeights = { speed: 1 };
  expect(findStructureProblem(state)).toBeNull();
});

describe('a saved job names only real factions and NPCs in its rewards', () => {
  function saveWithJob(rewards) {
    const state = validSave();
    state.missions.active = [
      {
        id: 'job_1',
        type: 'delivery',
        deadlineDay: 12,
        missionCargo: { good: 'registered_freight', quantity: 5 },
        requirements: { destination: 0, deadline: 7 },
        rewards,
      },
    ];
    return state;
  }

  it('accepts known names', () => {
    const state = saveWithJob({
      credits: 100,
      faction: { civilians: 5 },
      rep: { chen_barnards: 2 },
    });
    expect(findStructureProblem(state)).toBeNull();
  });

  it('rejects an unknown faction', () => {
    const state = saveWithJob({ credits: 100, faction: { guild: 5 } });
    expect(findStructureProblem(state)).toBe('missions is malformed');
  });

  it('rejects an unknown NPC', () => {
    const state = saveWithJob({ credits: 100, rep: { nobody: 2 } });
    expect(findStructureProblem(state)).toBe('missions is malformed');
  });
});

// The job board quotes a passenger's line, and throws on one it cannot find
describe('a saved passenger job names a line the game has', () => {
  function saveWithPassenger(passenger) {
    const state = validSave();
    state.missions.board = [
      {
        id: 'passenger_1',
        type: 'passenger',
        deadlineDay: 12,
        requirements: { destination: 0, deadline: 7, cargoSpace: 1 },
        rewards: { credits: 100 },
        passenger: {
          name: 'Dr. Chen',
          satisfaction: 50,
          satisfactionWeights: { speed: 1 },
          ...passenger,
        },
      },
    ];
    return state;
  }

  it('accepts a known type and line', () => {
    const state = saveWithPassenger({ type: 'scientist', line: 0 });
    expect(findStructureProblem(state)).toBeNull();
  });

  // Emergency patches and jumps read these for every passenger aboard
  it.each([
    ['no satisfaction', { satisfaction: undefined }],
    ['no satisfactionWeights', { satisfactionWeights: undefined }],
    ['a list of weights', { satisfactionWeights: [1] }],
    ['a weight that is no number', { satisfactionWeights: { speed: 'x' } }],
  ])('rejects %s', (_label, broken) => {
    const state = saveWithPassenger({ type: 'scientist', line: 0, ...broken });
    expect(findStructureProblem(state)).toBe('missions is malformed');
  });

  it('rejects a missing line', () => {
    const state = saveWithPassenger({ type: 'scientist' });
    expect(findStructureProblem(state)).toBe(
      'missions.board[0] has no text: A passenger job has no passenger line'
    );
  });
});

// Accepting a job throws on one with no deadline, so it could never be taken
it('rejects a job on the board with no deadline', () => {
  const state = validSave();
  const job = {
    id: 'cargo_run_1',
    type: 'delivery',
    requirements: { destination: 0, deadline: 7 },
    rewards: { credits: 100 },
    missionCargo: { good: 'grain', quantity: 5 },
  };
  state.missions.board = [job];
  expect(findStructureProblem(state)).toBeNull();
  delete job.requirements.deadline;
  expect(findStructureProblem(state)).toBe('missions is malformed');
});

// The HUD and job board name the good a job asks for, and throw on one they
// cannot name
describe('a saved job asks only for a good the game can name', () => {
  const jobs = {
    'trade delivery': { type: 'delivery' },
    'cargo run': {
      type: 'delivery',
      missionCargo: { good: 'registered_freight', quantity: 5 },
    },
    'Cole job': {
      type: 'delivery',
      source: 'cole',
      templateId: 'cole_courier',
    },
    'passenger job': {
      type: 'passenger',
      passenger: {
        name: 'Dr. Chen',
        type: 'scientist',
        line: 0,
        satisfaction: 50,
        satisfactionWeights: { speed: 1 },
      },
    },
  };

  function saveWithJobFor(job, cargo) {
    const state = validSave();
    state.missions.active = [
      {
        id: 'job_1',
        deadlineDay: 12,
        requirements: { destination: 0, deadline: 7, cargo, quantity: 5 },
        rewards: { credits: 100 },
        ...job,
      },
    ];
    return state;
  }

  it.each(Object.entries(jobs))('accepts ore on a %s', (_label, job) => {
    expect(findStructureProblem(saveWithJobFor(job, 'ore'))).toBeNull();
  });

  it.each(Object.entries(jobs))(
    'rejects an unknown good on a %s',
    (_label, job) => {
      expect(findStructureProblem(saveWithJobFor(job, 'moon_cheese'))).toBe(
        'missions.active[0] has no text: No English message: good.moon_cheese'
      );
    }
  );
});

describe('a job in a language whose translation is broken', () => {
  const KEY = 'mission.cargo.description';
  const translation = ES[KEY];
  afterEach(() => {
    ES[KEY] = translation;
    setLocale('en');
  });

  it('does not make a good save look bad', () => {
    ES[KEY] = 'Entrega para {nobody}';
    setLocale('es');
    const state = validSave();
    state.missions.board = [
      {
        id: 'cargo_run_1',
        type: 'delivery',
        requirements: { destination: 0, deadline: 7 },
        rewards: { credits: 100 },
        missionCargo: { good: 'grain', quantity: 5 },
      },
    ];
    expect(findStructureProblem(state)).toBeNull();
    expect(getLocale()).toBe('es');
  });
});

// Kept out of the table above, because these share their section's reason
describe('what pricing reads must have the shape it assumes', () => {
  /** @type {Record<string, (s: any) => void>} */
  const cases = {
    'economic event null': (s) => (s.world.activeEvents = [null]),
    'economic event systemId not a number': (s) =>
      (s.world.activeEvents[0].systemId = '0'),
    'economic event endDay not a number': (s) =>
      delete s.world.activeEvents[0].endDay,
    'economic event modifier not a number': (s) =>
      (s.world.activeEvents[0].modifiers.ore = 'x'),
    'economic event without modifiers': (s) =>
      delete s.world.activeEvents[0].modifiers,
    'world.marketConditions system not an object': (s) =>
      (s.world.marketConditions[0] = 5),
    'world.marketConditions value not a number': (s) =>
      (s.world.marketConditions[0].grain = 'x'),
  };

  it.each(Object.entries(cases))('rejects %s', (_label, breakIt) => {
    const state = validSave();
    breakIt(state);

    expect(findStructureProblem(state)).toMatch(
      /^world\.(activeEvents|marketConditions) is malformed$/
    );
  });
});

describe('a null section that needs only a default still loads', () => {
  it.each([
    ['activeEvents', []],
    ['marketConditions', {}],
  ])('world.%s', (section, filled) => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const state = validSave();
    state.world[section] = null;
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    expect(game.restoreState(state).success).toBe(true);
    expect(game.state.world[section]).toEqual(filled);
  });
});
