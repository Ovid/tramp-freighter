import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createTestGame } from '../test-utils.js';

describe('Mission Abandonment', () => {
  let manager;

  const testMission = {
    id: 'test_delivery_001',
    type: 'delivery',
    title: 'Test Delivery',
    giver: 'station_master',
    giverSystem: 0,
    requirements: { cargo: 'grain', quantity: 10, destination: 4, deadline: 7 },
    rewards: { credits: 500 },
    penalties: { failure: { rep: { cole_sol: -2 }, karma: -1 } },
  };

  beforeEach(() => {
    manager = createTestGame();
  });

  it('should remove mission from active and add to failed', () => {
    manager.acceptMission(testMission);
    const result = manager.abandonMission('test_delivery_001');

    expect(result.success).toBe(true);
    expect(manager.getActiveMissions()).toHaveLength(0);
    expect(manager.getState().missions.failed).toContain('test_delivery_001');
  });

  it('should apply failure penalties (rep and karma)', () => {
    manager.acceptMission(testMission);
    const repBefore = manager.getNPCState('cole_sol').rep;
    manager.abandonMission(testMission.id);

    expect(manager.getNPCState('cole_sol').rep).toBeLessThan(repBefore);
    expect(manager.getKarma()).toBe(-1);
  });

  // The confirm dialog promises "any penalties", faction ones included
  it('applies faction failure penalties', () => {
    manager.acceptMission({
      ...testMission,
      penalties: { failure: { faction: { civilians: -3 } } },
    });
    const before = manager.getFactionRep('civilians');
    manager.abandonMission(testMission.id);

    expect(manager.getFactionRep('civilians')).toBe(before - 3);
  });

  // The abandon dialog quotes this; trust scales a rise, so the preview must
  // come from the game, not from the raw penalty
  it('previews exactly what abandoning changes', () => {
    // The unknown NPC's penalty is skipped with a warning
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    manager.state.player.factions.civilians = 0;
    manager.acceptMission({
      ...testMission,
      penalties: {
        failure: {
          rep: { vasquez_epsilon: 10, cole_sol: -2, nobody: -5 },
          faction: { civilians: -3 },
          karma: -1,
        },
      },
    });
    const credits = manager.state.player.credits;
    const vasquez = manager.getNPCRep('vasquez_epsilon');
    const cole = manager.getNPCRep('cole_sol');
    const karma = manager.getKarma();
    const preview = manager.previewAbandonMission(testMission.id);

    manager.abandonMission(testMission.id);

    expect(preview).toEqual({
      fee: credits - manager.state.player.credits,
      bannedFrom: testMission.giverSystem,
      rep: {
        vasquez_epsilon: manager.getNPCRep('vasquez_epsilon') - vasquez,
        cole_sol: manager.getNPCRep('cole_sol') - cole,
      },
      faction: { civilians: manager.getFactionRep('civilians') },
      karma: manager.getKarma() - karma,
    });
  });

  it('should fail if mission not found', () => {
    const result = manager.abandonMission('nonexistent');
    expect(result.success).toBe(false);
  });

  it('should emit missionsChanged event', () => {
    manager.acceptMission(testMission);
    let emitted = null;
    manager.subscribe('missionsChanged', (data) => {
      emitted = data;
    });
    manager.abandonMission(testMission.id);
    expect(emitted).not.toBeNull();
    expect(emitted.active).toHaveLength(0);
  });

  it('should emit a new active array reference for React reactivity', () => {
    manager.acceptMission(testMission);
    const activeBefore = manager.getState().missions.active;
    let emittedActive = null;
    manager.subscribe('missionsChanged', (data) => {
      emittedActive = data.active;
    });
    manager.abandonMission(testMission.id);
    expect(emittedActive).not.toBe(activeBefore);
  });

  it('bans the giving board until 30 days from now', () => {
    manager.state.player.daysElapsed = 12;
    manager.acceptMission(testMission);
    manager.abandonMission(testMission.id);

    expect(manager.getState().missions.boardBans[0]).toBe(42);
  });

  it('a second failure at the same station restarts the ban', () => {
    manager.acceptMission(testMission);
    manager.abandonMission(testMission.id);
    manager.state.player.daysElapsed = 20;
    manager.acceptMission({ ...testMission, id: 'test_delivery_002' });
    manager.abandonMission('test_delivery_002');

    expect(manager.getState().missions.boardBans[0]).toBe(50);
  });

  it('a missed deadline bans the board', () => {
    manager.acceptMission(testMission);
    manager.updateTime(8);

    expect(manager.getState().missions.boardBans[0]).toBe(38);
  });

  it('seized cargo bans the board', () => {
    manager.state.missions.active = [
      {
        ...testMission,
        missionCargo: { good: 'unmarked_crates', quantity: 5 },
        deadlineDay: 10,
      },
    ];
    manager.state.ship.cargo = [];
    manager.state.ship.hiddenCargo = [];
    manager.failMissionsDueToCargoLoss();

    expect(manager.getState().missions.boardBans[0]).toBe(30);
  });

  it('a kidnapped passenger bans the board', () => {
    manager.acceptMission(testMission);
    manager.failMissionById(testMission.id, 'passenger_kidnapped');

    expect(manager.getState().missions.boardBans[0]).toBe(30);
  });

  it('a Cole job that misses its deadline bans nothing', () => {
    manager.acceptMission({ ...testMission, source: 'cole' });
    manager.updateTime(8);

    expect(manager.getState().missions.boardBans).toEqual({});
  });

  it('empties the board when a job fails at the station that gave it', () => {
    manager.state.player.currentSystem = 0;
    manager.refreshMissionBoard();
    expect(manager.getState().missions.board.length).toBeGreaterThan(0);

    manager.acceptMission(testMission);
    manager.abandonMission(testMission.id);

    expect(manager.getState().missions.board).toEqual([]);
  });

  it('charges 10% of the listed pay, rounded up', () => {
    manager.state.player.credits = 1000;
    manager.acceptMission({ ...testMission, rewards: { credits: 3205 } });
    manager.abandonMission(testMission.id);

    expect(manager.getState().player.credits).toBe(679);
  });

  it('takes what the player has when the fee is more, and adds no debt', () => {
    manager.state.player.credits = 100;
    const debtBefore = manager.getState().player.debt;
    manager.acceptMission({ ...testMission, rewards: { credits: 3205 } });
    manager.abandonMission(testMission.id);

    expect(manager.getState().player.credits).toBe(0);
    expect(manager.getState().player.debt).toBe(debtBefore);
  });

  it('charges nothing for a job that pays no credits', () => {
    manager.state.player.credits = 1000;
    manager.acceptMission({ ...testMission, rewards: {} });
    manager.abandonMission(testMission.id);

    expect(manager.getState().player.credits).toBe(1000);
  });

  it("charges a passenger job's fee on its listed pay, not its satisfaction pay", () => {
    manager.state.player.credits = 1000;
    manager.acceptMission({
      ...testMission,
      type: 'passenger',
      rewards: { credits: 2000 },
      passenger: { name: 'Ada', type: 'business', satisfaction: 100 },
    });
    manager.abandonMission(testMission.id);

    expect(manager.getState().player.credits).toBe(800);
  });

  // Waiting out a doomed job must not be cheaper than abandoning it
  it('a missed deadline charges the same fee as abandoning', () => {
    manager.state.player.credits = 1000;
    manager.acceptMission(testMission);
    manager.updateTime(8);

    expect(manager.getState().player.credits).toBe(950);
  });
});
