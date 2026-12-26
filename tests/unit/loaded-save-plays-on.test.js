import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EVENT_NAMES } from '@game/event-names.js';
import { SAVE_FORMAT_VERSION } from '@game/save-format.js';
import { MIGRATABLE_VERSIONS } from '@game/state/save-migrations.js';
import { coleFavorMission, createRealGame } from '../test-utils.js';

const EVERY_VERSION = [SAVE_FORMAT_VERSION, ...MIGRATABLE_VERSIONS];
const NPC = 'chen_barnards';

const savedFrom = (game, version = SAVE_FORMAT_VERSION) => {
  const save = JSON.parse(JSON.stringify(game.state));
  save.meta.version = version;
  return save;
};

const load = (save) => {
  const game = createRealGame();
  expect(game.restoreState(save)).toMatchObject({ success: true });
  return game;
};

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

describe("Cole's passenger job in a loaded save", () => {
  it.each(EVERY_VERSION)(
    'keeps its passenger from %s and completes at the destination',
    (version) => {
      const source = createRealGame();
      const mission = coleFavorMission(source, 'cole_passenger');
      source.missionManager.startOfferedJob(mission);
      source.state.missions.active[0].passenger.satisfaction = 45;
      const { satisfactionWeights } = mission.passenger;

      const game = load(savedFrom(source, version));

      expect(game.state.missions.active[0].passenger).toMatchObject({
        satisfaction: 45,
        satisfactionWeights,
      });
      game.state.player.currentSystem = mission.requirements.destination;
      expect(game.getCompletableMissions().map((m) => m.id)).toEqual([
        mission.id,
      ]);
      expect(game.completeMission(mission.id).success).toBe(true);
    }
  );

  it.each(EVERY_VERSION)(
    'keeps its passenger from %s while the favor is still pending',
    (version) => {
      const source = createRealGame();
      const mission = coleFavorMission(source, 'cole_passenger');
      source.debtManager.getFinance().pendingFavor = {
        mission,
        mandatory: true,
      };

      const game = load(savedFrom(source, version));

      expect(
        game.debtManager.getPendingFavor().mission.passenger
      ).toMatchObject({
        satisfaction: mission.passenger.satisfaction,
        satisfactionWeights: mission.passenger.satisfactionWeights,
      });
    }
  );
});

describe('a passenger job with no passenger', () => {
  const NONE = [undefined, null, false, 0, ''];
  const refused = {
    success: false,
    reason: expect.stringMatching(/^Save data failed structure validation: /),
  };

  // Docking at its destination would throw, and take the whole game down
  it.each(EVERY_VERSION)('is refused from %s, taken or still offered', (v) => {
    const source = createRealGame();
    const mission = coleFavorMission(source, 'cole_passenger');
    source.missionManager.startOfferedJob(mission);
    const taken = savedFrom(source, v);
    source.state.missions.active = [];
    source.debtManager.getFinance().pendingFavor = { mission, mandatory: true };
    const offered = savedFrom(source, v);

    for (const passenger of NONE) {
      const badTaken = structuredClone(taken);
      badTaken.missions.active[0].passenger = passenger;
      expect(createRealGame().restoreState(badTaken)).toEqual(refused);

      const badOffered = structuredClone(offered);
      badOffered.player.finance.pendingFavor.mission.passenger = passenger;
      expect(createRealGame().restoreState(badOffered)).toEqual(refused);
    }
  });
});

it('a job from an old save, whose penalty names no known NPC, still loads', () => {
  const source = createRealGame();
  source.state.missions.active.push({
    ...coleFavorMission(source, 'cole_intimidation'),
    deadlineDay: 61,
    // As the first job generator wrote it
    penalties: { failure: { rep: { station_master: -2 } } },
  });

  load(savedFrom(source));
});

// No tier holds these, so reading Cole's would throw once interest is due
it.each([
  [1000, 100],
  [-1e300, -100],
  [-9.5, -9],
])('a saved reputation of %d loads as %d, and days pass', (saved, loaded) => {
  const source = createRealGame();
  source.npcManager.ensureNPCState('cole_sol');
  const save = savedFrom(source);
  save.npcs.cole_sol.rep = saved;

  const game = load(save);

  expect(game.state.npcs.cole_sol.rep).toBe(loaded);
  expect(game.state.player.debt).toBeGreaterThan(0);
  expect(() => game.updateTime(40)).not.toThrow();
});

describe('story checks around a load', () => {
  const lowOnFuel = () => {
    const source = createRealGame();
    source.state.ship.fuel = 5;
    return source;
  };

  it('keeps the encounter that was open', () => {
    const source = lowOnFuel();
    source.dangerManager.openEncounter({
      type: 'distress_call',
      encounter: { id: 'd1', type: 'civilian_distress', options: ['respond'] },
    });

    const game = load(savedFrom(source));

    expect(game.getOpenEncounter()).toEqual(source.getOpenEncounter());
  });

  it('puts no story over an open encounter, and shows it the next day', () => {
    const source = lowOnFuel();
    source.undock();
    source.dangerManager.openEncounter({
      type: 'distress_call',
      encounter: { id: 'd1', type: 'civilian_distress', options: ['ignore'] },
    });

    const game = load(savedFrom(source));

    expect(game.getCurrentNarrative()).toBeNull();
    expect(game.state.world.narrativeEvents.pending).toEqual([]);

    game.state.world.openEncounter = null;
    game.updateTime(game.getDaysElapsed() + 1);
    expect(game.getCurrentNarrative()?.id).toBe('cond_low_fuel');
  });

  it('shows a due story by the next day that passes', () => {
    const game = load(savedFrom(lowOnFuel()));

    game.updateTime(game.getDaysElapsed() + 1);

    expect(game.getCurrentNarrative()?.id).toBe('cond_low_fuel');
  });

  it('still shows a due story after a load that threw', () => {
    const game = createRealGame();
    const emit = game.emit.bind(game);
    let thrown = false;
    vi.spyOn(game, 'emit').mockImplementation((name, ...rest) => {
      if (name === EVENT_NAMES.FUEL_CHANGED && !thrown) {
        thrown = true;
        throw new Error('boom');
      }
      return emit(name, ...rest);
    });
    expect(() => game.restoreState(savedFrom(createRealGame()))).toThrow(
      'boom'
    );

    game.state.ship.fuel = 5;
    game.updateTime(game.getDaysElapsed() + 1);

    expect(game.getCurrentNarrative()?.id).toBe('cond_low_fuel');
  });
});

describe('a loaded save plays on', () => {
  // What a game some way in holds, and a new one doesn't
  const inProgress = () => {
    const source = createRealGame();
    const { state } = source;
    state.player.daysElapsed = 40;
    state.player.credits = 50000;
    state.player.finance.nextCheckpoint = 45;
    state.missions.active.push({
      ...coleFavorMission(source, 'cole_intimidation'),
      rewards: { credits: 200, faction: { traders: 2 }, rep: { [NPC]: 3 } },
      acceptedDay: 40,
      deadlineDay: 61,
    });
    state.player.daysElapsed = 40;
    state.missions.completionHistory.push({ from: 0, to: 1, day: 38 });
    state.world.narrativeEvents.dockedSystems.push(1);
    state.world.narrativeEvents.flags.met_someone = true;
    source.claimNPCRepGain(NPC, 'greeting:0');
    return source;
  };

  const playOn = (game) => {
    expect(game.makeDebtPayment(100).success).toBe(true);
    game.refreshMissionBoard();
    expect(game.state.missions.board.length).toBeGreaterThan(0);
    expect(Number.isFinite(game.getCargoRemaining())).toBe(true);
    game.undock();
    expect(game.dock().success).toBe(true);
    game.updateTime(46);
    expect(game.state.player.finance.nextCheckpoint).toBeGreaterThan(46);
    // Playing on must leave a game that loads again
    load(savedFrom(game));
  };

  it('with every record it held', () => {
    const source = inProgress();
    const game = load(savedFrom(source));

    expect(game.state.missions).toEqual(source.state.missions);
    expect(game.state.player.finance).toEqual(source.state.player.finance);
    expect(game.state.world.narrativeEvents).toMatchObject({
      dockedSystems: [1],
      flags: { met_someone: true },
    });
    expect(game.claimNPCRepGain(NPC, 'greeting:0')).toBe(false);
    expect(game.claimNPCRepGain(NPC, 'greeting:1')).toBe(true);
    playOn(game);
  });

  it('and pays the standing its job lists', () => {
    const game = load(savedFrom(inProgress()));
    const [job] = game.state.missions.active;
    const { traders } = game.state.player.factions;
    game.state.player.currentSystem = job.requirements.destination;

    expect(game.completeMission(job.id).success).toBe(true);

    expect(game.state.player.factions.traders).toBe(traders + 2);
  });

  // Each stands in for a save from before the field was added
  it.each([
    ['completion history', (s) => delete s.missions.completionHistory],
    ['claimed rep gains', (s) => delete s.npcs[NPC].repGainsClaimed],
    ['docked systems', (s) => delete s.world.narrativeEvents.dockedSystems],
    ['story flags', (s) => delete s.world.narrativeEvents.flags],
    ['story records', (s) => delete s.world.narrativeEvents],
    ['a next checkpoint', (s) => delete s.player.finance.nextCheckpoint],
    ['finance', (s) => delete s.player.finance],
    ['missions', (s) => delete s.missions],
  ])('without %s', (_label, drop) => {
    const save = savedFrom(inProgress());
    drop(save);
    playOn(load(save));
  });
});
