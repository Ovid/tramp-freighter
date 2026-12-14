import { describe, it, expect, beforeEach } from 'vitest';
import { createTestGame } from '../test-utils.js';

describe('Completable Mission Detection', () => {
  let manager;

  beforeEach(() => {
    manager = createTestGame();
  });

  it('should return completable delivery mission at destination with cargo', () => {
    manager.acceptMission({
      id: 'completable_delivery',
      type: 'delivery',
      title: 'Grain to Sol',
      requirements: {
        cargo: 'grain',
        quantity: 10,
        destination: 0,
        deadline: 10,
      },
      rewards: { credits: 200 },
      penalties: { failure: {} },
    });

    const completable = manager.getCompletableMissions();
    expect(completable).toHaveLength(1);
    expect(completable[0].id).toBe('completable_delivery');
  });

  it('should not return missions for wrong destination', () => {
    manager.acceptMission({
      id: 'wrong_dest',
      type: 'delivery',
      requirements: {
        cargo: 'grain',
        quantity: 10,
        destination: 4,
        deadline: 10,
      },
      rewards: { credits: 200 },
      penalties: { failure: {} },
    });

    const completable = manager.getCompletableMissions();
    expect(completable).toHaveLength(0);
  });

  it('should not return missions with insufficient cargo', () => {
    manager.acceptMission({
      id: 'not_enough',
      type: 'delivery',
      requirements: {
        cargo: 'medicine',
        quantity: 10,
        destination: 0,
        deadline: 10,
      },
      rewards: { credits: 200 },
      penalties: { failure: {} },
    });

    const completable = manager.getCompletableMissions();
    expect(completable).toHaveLength(0);
  });

  it('should return completable passenger mission at destination', () => {
    manager.acceptMission({
      id: 'passenger_complete',
      type: 'passenger',
      requirements: { destination: 0, deadline: 10 },
      passenger: { type: 'business', satisfaction: 50 },
      rewards: { credits: 800 },
      penalties: { failure: {} },
    });

    const completable = manager.getCompletableMissions();
    expect(completable).toHaveLength(1);
  });

  // The pay includes a bonus the board's fare leaves out; the dialog says so
  it('marks a passenger delivered before the deadline as on time', () => {
    manager.acceptMission({
      id: 'passenger_on_time',
      type: 'passenger',
      requirements: { destination: 0, deadline: 10 },
      passenger: { type: 'business', satisfaction: 50 },
      rewards: { credits: 800 },
      penalties: { failure: {} },
    });
    expect(manager.getCompletableMissions()[0].onTime).toBe(true);

    manager.state.player.daysElapsed += 11;
    expect(manager.getCompletableMissions()[0].onTime).toBe(false);
  });

  // The notifier offers what getCompletableMissions lists and then calls
  // completeMission, so the two must never disagree.
  it('refuses a mission type it has no completion rule for, in both paths', () => {
    manager.acceptMission({
      id: 'unknown_type',
      type: 'special',
      requirements: { deadline: 10 },
      rewards: { credits: 200 },
      penalties: { failure: {} },
    });

    expect(manager.getCompletableMissions()).toHaveLength(0);
    expect(manager.completeMission('unknown_type').success).toBe(false);
  });
});
