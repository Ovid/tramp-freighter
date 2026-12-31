import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { SOL_SYSTEM_ID } from '@game/constants/game.js';
import { TradingSystem } from '@game/game-trading.js';
import { gameDayToDate } from '@game/utils/date-utils.js';
import { checkSave } from '@game/state/save-structure.js';
import { MIGRATABLE_VERSIONS } from '@game/state/save-migrations.js';
import {
  generateCargoRun,
  generatePassengerMission,
} from '@game/mission-generator.js';
import { SAVE_FORMAT_VERSION, SAVE_KEY } from '@game/save-format.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { coleFavorMission, createRealGame, keptBySave } from '../test-utils.js';

/**
 * Validates: docs/plans/2026-02-24-restore-state-design.md#any-stored-data-loads-as-a-valid-game-or-is-refused
 * Validates: docs/plans/2026-02-24-restore-state-design.md#loading-a-save-twice-changes-nothing-more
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
  gameDayToDate(game.getDaysElapsed());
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
  return prices.every(Number.isFinite) && playsOn(game);
}

/**
 * Loads a save, saves it, and loads that. Returns null when the first load
 * refuses it, and otherwise whether the second changed nothing.
 */
function settlesAtOnce(save) {
  store = { [SAVE_KEY]: JSON.stringify(save) };
  const first = freshGame();
  if (!first.loadGame()) return null;
  first.saveGame();
  const second = freshGame();
  if (!second.loadGame() || second.getLoadRepairs().length > 0) return false;
  return (
    JSON.stringify(keptBySave(second)) === JSON.stringify(keptBySave(first))
  );
}

const NPC = 'chen_barnards';

/** @returns {boolean} Whether every number in a JSON value is finite */
const allFinite = (value) =>
  typeof value === 'number'
    ? Number.isFinite(value)
    : value === null ||
      typeof value !== 'object' ||
      Object.values(value).every(allFinite);

/**
 * Plays a loaded game through what reads the rest of its save: docking, its
 * stories, jobs, debts, and the days that pass. Throws if the game does.
 * Returns whether the game that leaves can be saved and loaded again.
 */
function playsOn(game) {
  const answerStories = () => {
    // A chained story shows its next step at once
    for (let i = 0; i < 5 && game.getCurrentNarrative(); i++) {
      const step = game.getCurrentNarrative();
      game.resolveNarrativeChoice(step, step.content.choices[0]);
    }
  };
  game.acknowledgeShipLoss();
  game.dock();
  answerStories();
  game.makeDebtPayment(100);
  game.refreshMissionBoard();
  game.claimNPCRepGain(NPC, 'another');
  game.repayLoan(NPC);
  if (!Number.isFinite(game.getCargoRemaining())) return false;
  for (const job of game.getState().missions.active) {
    game.undock();
    game.updateLocation(job.requirements.destination);
    game.dock();
    answerStories();
    game.getCompletableMissions();
    game.completeMission(job.id);
  }
  for (const job of [...game.getState().missions.board]) {
    game.acceptMission(job.id);
  }
  // Long enough for every job still active to run out
  for (const days of [1, 6, 30]) {
    game.updateTime(game.getDaysElapsed() + days);
    answerStories();
  }
  if (!allFinite(game.state)) return false;
  return checkSave(JSON.parse(JSON.stringify(game.state)), STAR_DATA).valid;
}

/** @returns {object} The save of a game some way in, with every section used */
function saveInProgress() {
  const game = createRealGame({ seed: 'in-progress' });
  const { state } = game;
  const offered = coleFavorMission(game, 'cole_courier');
  const taken = ['cole_passenger', 'cole_intimidation'].map((id) => ({
    ...coleFavorMission(game, id),
    rewards: {
      credits: 200,
      faction: { traders: 2 },
      rep: { [NPC]: 3 },
      karma: 1,
    },
    acceptedDay: 40,
    deadlineDay: 61,
  }));
  // The generator gives a job only a faction penalty, but the type allows all
  const stationJob = (job, id) => ({
    ...job,
    id,
    penalties: {
      failure: { ...job.penalties.failure, rep: { [NPC]: -2 }, karma: -1 },
    },
  });
  const cargoRun = generateCargoRun(SOL.id, STAR_DATA, WORMHOLE_DATA);
  const fare = generatePassengerMission(SOL.id, STAR_DATA, WORMHOLE_DATA);
  state.player.daysElapsed = 40;
  state.player.credits = 50000;
  state.player.finance.nextCheckpoint = 45;
  state.player.finance.pendingFavor = { mission: offered, mandatory: false };
  // Its cargo isn't aboard, so it can only fail
  const doomed = stationJob(cargoRun, 'cargo_run_taken');
  state.missions.active.push(...taken, {
    ...doomed,
    acceptedDay: 40,
    deadlineDay: 61,
  });
  state.missions.board = [
    stationJob(cargoRun, 'cargo_run_listed'),
    stationJob(fare, 'fare_listed'),
  ];
  state.missions.boardLastRefresh = 40;
  state.missions.completionHistory.push({ from: 0, to: 1, day: 38 });
  Object.assign(state.world.narrativeEvents, {
    dockedSystems: [1],
    flags: { met_someone: true },
    cooldowns: { dock_cheap_fuel: 41 },
  });
  game.claimNPCRepGain(NPC, 'greeting:0');
  Object.assign(state.npcs[NPC], {
    lastTipDay: 30,
    lastFavorDay: 35,
    loanAmount: 5000,
    loanDay: 35,
    lastFreeRepairDay: 30,
  });
  // A game lacks both until something is sold or an event starts
  state.world.marketConditions = { [SOL.id]: { grain: 5 } };
  state.world.activeEvents = [
    {
      id: 'event_1',
      type: 'mining_strike',
      systemId: SOL.id,
      startDay: 38,
      endDay: 50,
      modifiers: { ore: 1.5 },
    },
  ];
  // Every list filled, so each kind of entry is tried with wrong values
  state.world.shipLoss = {
    mode: 'normal',
    system: 'hull',
    cause: 'flee_pirates',
    systemId: SOL.id,
    day: 19,
    rescue: {
      cargo: [{ good: 'grain', qty: 5 }],
      failedJobs: [{ ...cargoRun, bannedFrom: SOL.id, fee: 100 }],
      credits: 1000,
      fine: 200,
      days: 21,
      interest: 300,
      missedCheckIn: true,
      favorLapsed: false,
      favorOffered: true,
      defaultedLoans: [NPC],
      tow: 20000,
      stake: 500,
      debt: 40000,
      heatBefore: 5,
      heatAfter: 13,
      raised: ['hull'],
    },
  };
  return JSON.parse(JSON.stringify(state));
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
    validSave ??= saveInProgress();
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

  // The random values below seldom land on a given field, so these are tried on
  // every one
  it('a valid save with any one field replaced by a plain wrong value loads and plays, or is refused cleanly', () => {
    const wrong = [null, 'x', '0', -1, -1e300, 1e300, {}, []];
    const unplayable = [];
    for (const path of pathsOf(validSave)) {
      for (const value of wrong) {
        const raw = JSON.stringify(setAt(validSave, path, value));
        let problem = null;
        try {
          if (!loadsSafely(raw)) problem = 'spoiled';
        } catch (error) {
          problem = error.message;
        }
        if (problem) unplayable.push([path.join('.'), value, problem]);
      }
    }
    expect(unplayable).toEqual([]);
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

  it('a save the loader repaired needs no more repairs when loaded again', () => {
    const unsettled = [];
    let loaded = 0;
    for (const path of pathsOf(validSave)) {
      for (const value of [undefined, null, 0.5, 1e6, []]) {
        const settled = settlesAtOnce(setAt(validSave, path, value));
        if (settled !== null) loaded++;
        if (settled === false) unsettled.push([path.join('.'), value]);
      }
    }
    expect(unsettled).toEqual([]);
    expect(loaded).toBeGreaterThan(0);
  });

  it('an older save the loader repaired needs no more repairs when loaded again', () => {
    const paths = pathsOf(validSave).filter(
      (path) => !['meta', 'meta.version'].includes(path.join('.'))
    );
    let loaded = 0;
    fc.assert(
      fc.property(
        fc.constantFrom(...paths),
        fc.option(fc.jsonValue(), { nil: undefined }),
        fc.constantFrom(...MIGRATABLE_VERSIONS),
        (path, replacement, version) => {
          const old = setAt(validSave, path, replacement);
          old.meta.version = version;
          const settled = settlesAtOnce(old);
          if (settled !== null) loaded++;
          return settled !== false;
        }
      ),
      RUNS
    );
    expect(loaded).toBeGreaterThan(0);
  });
});
