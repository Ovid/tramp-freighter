import { describe, it, expect } from 'vitest';
import { SOL_SYSTEM_ID } from '@game/constants.js';
import { createRealGame } from '../test-utils.js';

/**
 * Docking hides the encounter panel, and only a reload brings it back, so
 * the encounter would block every jump with nothing on screen to finish it.
 *
 * Feature: open encounter, Decision 2 (no jump while open), extended to docking
 */
describe('dock while an encounter is open', () => {
  it('is refused and charges nothing', () => {
    const game = createRealGame({ navigation: true, seed: 'dock-refusal' });
    game.startEncounter({
      type: 'inspection',
      encounter: {
        id: 'i1',
        type: 'inspection',
        systemId: SOL_SYSTEM_ID,
        severity: 'routine',
      },
    });
    const creditsBefore = game.getState().player.credits;

    const result = game.dock();

    expect(result.success).toBe(false);
    expect(result.reason).toMatch(/encounter/i);
    expect(result.arrival).toBeNull();
    expect(game.getState().player.credits).toBe(creditsBefore);
  });
});
