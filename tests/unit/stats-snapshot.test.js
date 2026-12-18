import { describe, it, expect } from 'vitest';
import { createRealGame } from '../test-utils.js';

describe('StateManager.getStatsSnapshot', () => {
  it('builds the stats snapshot, so the coordinator only delegates', () => {
    const game = createRealGame();
    game.state.stats.jumpsCompleted = 3;
    game.state.player.daysElapsed = 4.6;

    const snapshot = game.stateManager.getStatsSnapshot();

    expect(snapshot).toEqual(game.getStatsSnapshot());
    expect(snapshot.jumpsCompleted).toBe(3);
    expect(snapshot.daysElapsed).toBe(5);
    expect(snapshot.visitedCount).toBe(game.getVisitedSystems().length);
  });
});
