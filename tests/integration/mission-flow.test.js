import { describe, it, expect, beforeEach } from 'vitest';
import { createTestGame, acceptJob } from '../test-utils.js';

describe('Mission Flow Integration', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  it('should complete full mission lifecycle: board → accept → travel → complete', () => {
    const board = manager.refreshMissionBoard();
    expect(board.length).toBeGreaterThan(0);

    // Passenger missions pay by satisfaction, so their reward isn't fixed
    const mission = board.find((m) => m.type !== 'passenger') || board[0];
    const acceptResult = acceptJob(manager, mission);
    expect(acceptResult.success).toBe(true);
    expect(manager.getActiveMissions()).toHaveLength(1);

    const activeMission = manager.getActiveMissions()[0];
    manager.updateLocation(activeMission.requirements.destination);

    const state = manager.getState();
    const existingCargo = state.ship.cargo
      .filter((c) => c.good === activeMission.requirements.cargo)
      .reduce((sum, c) => sum + c.qty, 0);

    if (existingCargo < activeMission.requirements.quantity) {
      state.ship.cargo.push({
        good: activeMission.requirements.cargo,
        qty: activeMission.requirements.quantity,
        buyPrice: 10,
        buySystem: 0,
        buyDate: 0,
      });
    }

    const creditsBefore = state.player.credits;
    const completeResult = manager.completeMission(activeMission.id);
    expect(completeResult.success).toBe(true);

    // Cole withholds part of the pay
    const net = activeMission.rewards.credits - completeResult.withheld;
    expect(state.player.credits).toBe(creditsBefore + net);
    expect(manager.getActiveMissions()).toHaveLength(0);
    expect(state.missions.completed).toContain(activeMission.id);
  });

  it('should handle mission abandonment flow', () => {
    const board = manager.refreshMissionBoard();
    acceptJob(manager, board[0]);
    expect(manager.getActiveMissions()).toHaveLength(1);

    const result = manager.abandonMission(board[0].id);
    expect(result.success).toBe(true);
    expect(manager.getActiveMissions()).toHaveLength(0);
    expect(manager.getState().missions.failed).toContain(board[0].id);
  });

  it('should handle mission deadline expiry flow', () => {
    const board = manager.refreshMissionBoard();
    acceptJob(manager, board[0]);

    const activeMission = manager.getActiveMissions()[0];
    manager.updateTime(activeMission.deadlineDay + 1);

    expect(manager.getActiveMissions()).toHaveLength(0);
    expect(manager.getState().missions.failed).toContain(activeMission.id);
  });
});
