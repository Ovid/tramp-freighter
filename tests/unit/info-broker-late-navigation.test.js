import { describe, it, expect } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '@game/game-navigation.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';

describe('listAvailableIntelligence with a navigation system attached later', () => {
  it('uses the navigation system attached after construction', () => {
    const game = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
    game.initNewGame();
    game.navigationSystem = new NavigationSystem(
      TEST_STAR_DATA,
      TEST_WORMHOLE_DATA
    );

    expect(game.listAvailableIntelligence().length).toBeGreaterThan(0);
  });
});
