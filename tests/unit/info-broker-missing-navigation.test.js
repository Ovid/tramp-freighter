import { describe, it, expect } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';

describe('listAvailableIntelligence without a navigation system', () => {
  it('names the missing navigation system instead of listing nothing', () => {
    const game = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
    game.initNewGame();

    expect(() => game.listAvailableIntelligence()).toThrow(
      /no NavigationSystem attached/
    );
  });
});
