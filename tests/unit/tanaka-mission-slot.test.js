import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRealGame, acceptJob } from '../test-utils.js';
import { MISSION_CONFIG } from '../../src/game/constants/missions.js';

describe('Tanaka quest mission slot', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('isTanakaQuestActive should return false when quest not started', () => {
    expect(game.isTanakaQuestActive()).toBe(false);
  });

  it('isTanakaQuestActive should return true when quest is at stage 1+', () => {
    const state = game.state;
    state.quests.tanaka = {
      stage: 1,
      data: { _rewardsClaimedStage: 0 },
      startedDay: 0,
      completedDay: null,
    };
    expect(game.isTanakaQuestActive()).toBe(true);
  });

  it('isTanakaQuestActive should return false when stage 5 rewards claimed', () => {
    const state = game.state;
    state.quests.tanaka = {
      stage: 5,
      data: { _rewardsClaimedStage: 5 },
      startedDay: 0,
      completedDay: null,
    };
    expect(game.isTanakaQuestActive()).toBe(false);
  });

  it('should count Tanaka quest as occupying a mission slot', () => {
    const state = game.state;
    state.missions.active = Array.from(
      { length: MISSION_CONFIG.MAX_ACTIVE - 1 },
      (_, i) => ({ id: `regular_${i}` })
    );
    const mission = {
      id: 'board_mission',
      type: 'delivery',
      requirements: { deadline: 10, destination: 5 },
    };
    state.missions.board.push(mission);
    expect(game.validateAcceptMission(mission.id).valid).toBe(true);

    state.quests.tanaka = {
      stage: 1,
      data: { _rewardsClaimedStage: 0 },
      startedDay: 0,
      completedDay: null,
    };
    expect(game.validateAcceptMission(mission.id).valid).toBe(false);
  });

  // The board lists only jobs, so a full count needs the quest named
  it('says the quest takes a slot when it is what fills the last one', () => {
    const state = game.state;
    state.missions.active = Array.from(
      { length: MISSION_CONFIG.MAX_ACTIVE - 1 },
      (_, i) => ({ id: `regular_${i}` })
    );
    state.quests.tanaka = {
      stage: 1,
      data: { _rewardsClaimedStage: 0 },
      startedDay: 0,
      completedDay: null,
    };
    const { reason } = game.validateAcceptMission('board_mission');
    expect(reason).toMatch(/Tanaka/);
  });

  it('should reject mission acceptance when Tanaka + regular missions fill all slots', () => {
    const state = game.state;
    state.quests.tanaka = {
      stage: 1,
      data: { _rewardsClaimedStage: 0 },
      startedDay: 0,
      completedDay: null,
    };

    // Add 2 regular missions (fills remaining 2 of 3 slots)
    state.missions.active = [
      {
        id: 'test1',
        type: 'delivery',
        title: 'Test 1',
        requirements: { deadline: 10, destination: 5 },
        destination: { systemId: 5, name: 'Wolf 359' },
        rewards: { credits: 100 },
      },
      {
        id: 'test2',
        type: 'delivery',
        title: 'Test 2',
        requirements: { deadline: 10, destination: 5 },
        destination: { systemId: 5, name: 'Wolf 359' },
        rewards: { credits: 100 },
      },
    ];

    const result = acceptJob(game, {
      id: 'test3',
      type: 'delivery',
      title: 'Test 3',
      requirements: { deadline: 10, destination: 5 },
      destination: { systemId: 5, name: 'Wolf 359' },
      rewards: { credits: 100 },
    });
    expect(result.success).toBe(false);
  });
});
