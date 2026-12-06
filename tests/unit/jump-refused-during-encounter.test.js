import { describe, it, expect } from 'vitest';
import { SOL_SYSTEM_ID } from '../../src/game/constants.js';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: open encounter, Decision 2 (at most one open; no jump while open)
 */
describe('jump while an encounter is open', () => {
  it('is refused and changes nothing', async () => {
    const game = createRealGame({ navigation: true, seed: 'jump-refusal' });
    const target = game.navigationSystem.getConnectedSystems(SOL_SYSTEM_ID)[0];
    game.startEncounter({
      type: 'inspection',
      encounter: {
        id: 'i1',
        type: 'inspection',
        systemId: SOL_SYSTEM_ID,
        severity: 'routine',
      },
    });
    const fuelBefore = game.getState().ship.fuel;

    const result = await game.executeJump(target);

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/encounter/i);
    expect(game.getState().player.currentSystem).toBe(SOL_SYSTEM_ID);
    expect(game.getState().ship.fuel).toBe(fuelBefore);
  });
});
