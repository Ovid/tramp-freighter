import { describe, expect, it } from 'vitest';

import { createRealGame } from '../test-utils.js';

describe('Integration: a jump after mending a critical system', () => {
  function gameWithCriticalHull() {
    const game = createRealGame();
    game.state.ship.quirks = [];
    game.state.player.credits = 0;
    game.state.player.docked = true;
    game.updateShipCondition(5, 80, 90);
    return game;
  }

  /** @returns {Promise<number>} Hull points the jump wore away */
  async function hullWornByJump(game) {
    const before = game.getShip().hull;
    const [neighbour] = game.getConnectedSystems(
      game.state.player.currentSystem
    );
    await game.executeJump(neighbour);
    return before - game.getShip().hull;
  }

  it('wears a hull lifted by the free patch at the ordinary rate', async () => {
    const game = gameWithCriticalHull();
    expect(game.applyEmergencyPatch('hull').success).toBe(true);
    expect(game.getShip().hull).toBe(21);

    expect(await hullWornByJump(game)).toBe(2);
  });

  it('wears a hull lifted with parts of the engine at the ordinary rate', async () => {
    const game = gameWithCriticalHull();
    const result = game.cannibalizeSystem('hull', [
      { system: 'engine', amount: 12 },
      { system: 'lifeSupport', amount: 12 },
    ]);
    expect(result.success).toBe(true);
    expect(game.getShip()).toMatchObject({
      hull: 21,
      engine: 68,
      lifeSupport: 78,
    });

    expect(await hullWornByJump(game)).toBe(2);
  });
});
