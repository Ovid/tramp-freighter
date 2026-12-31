import { describe, it, expect, beforeEach } from 'vitest';
import { PASSENGER_CONFIG } from '../../src/game/constants/missions.js';
import {
  createTestGame,
  TEST_STAR_DATA,
  TEST_WORMHOLE_DATA,
  acceptJob,
} from '../test-utils.js';
import { generatePassengerMission } from '../../src/game/mission-generator.js';

describe('Passenger Mission Lifecycle', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  it('should complete full passenger lifecycle with satisfaction tracking', () => {
    const mission = generatePassengerMission(
      0,
      TEST_STAR_DATA,
      TEST_WORMHOLE_DATA,
      () => 0.5
    );

    const acceptResult = acceptJob(manager, mission);
    expect(acceptResult.success).toBe(true);

    const active = manager.getActiveMissions();
    expect(active).toHaveLength(1);
    expect(active[0].passenger).toBeDefined();
    const initialSatisfaction = active[0].passenger.satisfaction;
    expect(initialSatisfaction).toBe(PASSENGER_CONFIG.INITIAL_SATISFACTION);

    // A wealthy passenger weighs speed, so a delay costs satisfaction
    manager.updatePassengerSatisfaction('delay');
    expect(active[0].passenger.satisfaction).toBeLessThan(initialSatisfaction);

    manager.updateLocation(mission.requirements.destination);

    const state = manager.state;
    const creditsBefore = state.player.credits;
    const completeResult = manager.completeMission(mission.id);
    expect(completeResult.success).toBe(true);

    const creditsEarned = state.player.credits - creditsBefore;
    expect(creditsEarned).toBeGreaterThan(0);

    expect(state.missions.completed).toContain(mission.id);
    expect(state.missions.active).toHaveLength(0);
  });

  it('should reject passenger mission when cargo space is full', () => {
    const mission = generatePassengerMission(
      0,
      TEST_STAR_DATA,
      TEST_WORMHOLE_DATA,
      () => 0.5
    );

    // A full hold leaves no berth for the passenger
    const state = manager.state;
    state.ship.cargo = [
      {
        good: 'grain',
        qty: 50,
        buyPrice: 10,
        buySystem: 0,
        buyDate: 0,
      },
    ];

    const result = acceptJob(manager, mission);
    expect(result.success).toBe(false);
    expect(result.reason).toContain('cargo space');
  });

  it('should track multiple satisfaction events and affect final payment', () => {
    // This roll draws a scientist, whose safety weight makes combat cost
    // satisfaction
    const mission = generatePassengerMission(
      0,
      TEST_STAR_DATA,
      TEST_WORMHOLE_DATA,
      () => 0.7
    );

    acceptJob(manager, mission);
    const state = manager.state;

    manager.updatePassengerSatisfaction('delay');
    manager.updatePassengerSatisfaction('delay');
    manager.updatePassengerSatisfaction('combat');

    // 50, less 10 for each delay and 6 for the fight
    expect(state.missions.active[0].passenger.satisfaction).toBe(24);

    manager.updateLocation(mission.requirements.destination);
    const creditsBefore = state.player.credits;
    const { withheld } = manager.completeMission(mission.id);

    const { DISSATISFIED, ON_TIME_BONUS } =
      PASSENGER_CONFIG.PAYMENT_MULTIPLIERS;
    const fare = Math.round(
      mission.rewards.credits * (DISSATISFIED + ON_TIME_BONUS)
    );
    expect(withheld).toBeGreaterThan(0);
    expect(state.player.credits - creditsBefore).toBe(fare - withheld);
  });
});
