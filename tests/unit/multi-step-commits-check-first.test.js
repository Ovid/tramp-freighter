import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { REPUTATION_BOUNDS } from '@game/constants/npcs.js';
import { createTestGame, placeAtNPC, acceptJob } from '../test-utils.js';

// A step that can throw is checked before the first write, so a bad name in
// a saved job or quest leaves the game as it was.
describe('multi-step actions check before writing', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('leaves a job active and unpaid when its reward names an unknown faction', () => {
    acceptJob(game, {
      id: 'stale_job',
      type: 'delivery',
      title: 'Grain to Sol',
      requirements: {
        cargo: 'grain',
        quantity: 10,
        destination: 0,
        deadline: 10,
      },
      rewards: { credits: 200, faction: { pirates_of_old: 5 } },
      penalties: { failure: {} },
    });
    const credits = game.getState().player.credits;

    expect(() => game.completeMission('stale_job')).toThrow(/pirates_of_old/);

    expect(game.getState().player.credits).toBe(credits);
    expect(game.getState().missions.active.map((m) => m.id)).toContain(
      'stale_job'
    );
  });

  it('leaves quest rewards unclaimed and unpaid when they name an unknown NPC', () => {
    game.registerQuest({
      id: 'stale_quest',
      name: 'Stale',
      npcs: [],
      victoryStage: 1,
      stages: [
        { stage: 1, rewards: { credits: 100, rep: { nobody_here: 5 } } },
      ],
    });
    game.state.quests.stale_quest.stage = 1;
    const credits = game.getState().player.credits;

    expect(() => game.claimStageRewards('stale_quest')).toThrow(/nobody_here/);

    expect(game.getState().player.credits).toBe(credits);
    expect(game.hasClaimedStageRewards('stale_quest')).toBe(false);
  });
});

// A cargo write throws on a stack the next load would refuse, and each
// action here writes cargo before anything else, so the throw leaves the game
// as it was. The planted stack stands in for a producer bug.
describe('a refused cargo write changes nothing else', () => {
  const BAD = { good: 'not_a_good', qty: 1, buyPrice: 5 };
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createTestGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('buying charges nothing', () => {
    game.state.ship.cargo = [BAD];
    const credits = game.getState().player.credits;

    expect(() => game.buyGood('grain', 1)).toThrow('not a known good');

    expect(game.getState().player.credits).toBe(credits);
  });

  it('selling pays nothing', () => {
    game.updateCargo([{ good: 'grain', qty: 2, buyPrice: 5 }]);
    game.state.ship.cargo = [...game.state.ship.cargo, BAD];
    const credits = game.getState().player.credits;

    expect(() => game.sellGood(0, 1)).toThrow('not a known good');

    expect(game.getState().player.credits).toBe(credits);
    expect(game.getState().stats.cargoHauled).toBe(0);
  });

  it('accepting a cargo run leaves the job on the board', () => {
    const job = {
      id: 'run_1',
      type: 'delivery',
      title: 'Grain run',
      requirements: { destination: 1, deadline: 10 },
      missionCargo: { good: 'grain', quantity: 3 },
      rewards: { credits: 100 },
      penalties: { failure: {} },
    };
    game.state.missions.board = [job];
    game.state.ship.cargo = [BAD];

    expect(() => acceptJob(game, job)).toThrow('not a known good');

    expect(game.getState().missions.active).toEqual([]);
    expect(game.getState().missions.board.map((m) => m.id)).toEqual(['run_1']);
  });

  describe('NPC storage', () => {
    const NPC_ID = 'rodriguez_procyon';
    let npc;

    beforeEach(() => {
      placeAtNPC(game, NPC_ID);
      npc = game.npcManager.ensureNPCState(NPC_ID);
      npc.rep = REPUTATION_BOUNDS.FRIENDLY_MIN;
      npc.lastFavorDay = null;
    });

    it('storing leaves nothing with the NPC', () => {
      npc.storedCargo = [];
      game.updateCargo([{ good: 'grain', qty: 2, buyPrice: 5 }]);
      game.state.ship.cargo = [...game.state.ship.cargo, BAD];

      expect(() =>
        game.storeCargo(NPC_ID, [{ stackIndex: 0, qty: 2 }])
      ).toThrow('not a known good');

      expect(npc.storedCargo).toEqual([]);
    });

    it('retrieving leaves the cargo with the NPC', () => {
      npc.storedCargo = [BAD];

      expect(() =>
        game.retrieveCargo(NPC_ID, [{ stackIndex: 0, qty: 1 }])
      ).toThrow('not a known good');

      expect(npc.storedCargo).toEqual([BAD]);
    });
  });

  describe('moving between the holds', () => {
    const GRAIN = { good: 'grain', qty: 2, buyPrice: 5 };

    beforeEach(() => {
      game.state.ship.upgrades = ['smuggler_panels'];
    });

    it('hiding loses no units when the hidden hold is refused', () => {
      game.updateCargo([GRAIN]);
      game.state.ship.hiddenCargo = [BAD];

      expect(() => game.moveToHiddenCargo(0, 2)).toThrow('not a known good');

      expect(game.getState().ship.cargo).toEqual([GRAIN]);
    });

    it('unhiding loses no units when the main hold is refused', () => {
      game.updateHiddenCargo([GRAIN]);
      game.state.ship.cargo = [BAD];

      expect(() => game.moveToRegularCargo(0, 2)).toThrow('not a known good');

      expect(game.getState().ship.hiddenCargo).toEqual([GRAIN]);
    });
  });
});
