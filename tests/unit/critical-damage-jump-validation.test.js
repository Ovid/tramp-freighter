import { describe, expect, it } from 'vitest';

import { createRealGame } from '../test-utils.js';

describe('a jump with critical systems', () => {
  it('is allowed, however worn the ship is', () => {
    const game = createRealGame();
    game.updateShipCondition(5, 5, 5);
    const [neighbour] = game.getConnectedSystems(
      game.state.player.currentSystem
    );

    expect(game.previewJump(neighbour)).toMatchObject({
      valid: true,
      reason: null,
      code: null,
    });
  });
});
