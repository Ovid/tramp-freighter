import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createTestGame } from '../test-utils.js';
import { createDefaultMissionState } from '@game/state/state-validators.js';

describe('MissionManager.refreshMissionBoard – passes dangerZone', () => {
  let game;
  let manager;

  beforeEach(() => {
    game = createTestGame();
    manager = game.missionManager;
    game.state.player.daysElapsed = 5;
    game.state.player.currentSystem = 0;
    game.state.missions = {
      ...createDefaultMissionState(),
      boardLastRefresh: -1,
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should generate a mission board without errors', () => {
    const board = manager.refreshMissionBoard();
    expect(board).toEqual(expect.any(Array));
  });

  it('does not re-offer accepted jobs when an emptied board regenerates', () => {
    const board = manager.refreshMissionBoard();
    game.state.missions.active = board.map((m) => ({ ...m }));
    game.state.missions.board = [];

    const again = manager.refreshMissionBoard();

    const acceptedIds = new Set(board.map((m) => m.id));
    expect(again.filter((m) => acceptedIds.has(m.id))).toEqual([]);
  });

  it("empties a banned station's board in state, even one generated today", () => {
    manager.refreshMissionBoard();
    expect(game.state.missions.board.length).toBeGreaterThan(0);

    game.state.missions.boardBans[0] = 35;
    manager.refreshMissionBoard();

    expect(game.state.missions.board).toEqual([]);
  });

  it('opens the board again on the day the ban lifts, and forgets the ban', () => {
    game.state.missions.boardBans[0] = 5;
    manager.refreshMissionBoard();

    expect(game.state.missions.board.length).toBeGreaterThan(0);
    expect(game.state.missions.boardBans).toEqual({});
  });

  it("leaves other stations' boards alone", () => {
    game.state.missions.boardBans[1] = 40;
    manager.refreshMissionBoard();

    expect(game.state.missions.board.length).toBeGreaterThan(0);
    expect(game.state.missions.boardBans).toEqual({ 1: 40 });
  });

  it('counts the days left on the current station ban', () => {
    game.state.missions.boardBans[0] = 28;
    expect(game.getBoardBanDaysRemaining()).toBe(23);
  });

  it('is 0 at a station with no ban', () => {
    expect(game.getBoardBanDaysRemaining()).toBe(0);
  });
});
