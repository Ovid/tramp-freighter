import { describe, it, expect } from 'vitest';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { TEST_STAR_DATA, TEST_WORMHOLE_DATA } from '../test-data.js';

// Managers that only run during a game name the fault when called without
// one, instead of failing on a null dereference somewhere inside
describe('manager state reads before a game is loaded', () => {
  const NO_GAME =
    'GameCoordinator has no game state: start or load a game first';

  it('names the fault for an in-game-only state read', () => {
    const game = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
    expect(() => game.infoBrokerManager.capabilities.getState()).toThrow(
      NO_GAME
    );
  });

  it('still answers null where a read before a game is expected', () => {
    const game = new GameCoordinator(TEST_STAR_DATA, TEST_WORMHOLE_DATA);
    expect(game.saveLoadManager.capabilities.getState()).toBeNull();
  });
});
