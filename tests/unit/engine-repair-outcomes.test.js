import { describe, it, expect } from 'vitest';
import { FAILURE_CONFIG } from '../../src/game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

const { EMERGENCY_RESTART, JURY_RIG } = FAILURE_CONFIG.ENGINE_FAILURE;
const ENGINE = 25;
const MAX_SEEDS = 100;

/** Answers an engine failure in the first seeded game with that result. */
function repair(choice, success) {
  for (let i = 0; i < MAX_SEEDS; i++) {
    const game = createRealGame({ seed: `repair-${i}` });
    game.updateShipCondition(80, ENGINE, 70);
    game.startEncounter({
      type: 'mechanical_failure',
      encounter: { type: 'engine_failure', severity: ENGINE },
    });
    const credits = game.getPlayer().credits;
    const result = game.chooseEncounterOption(choice);
    if (result.outcome.success === success) {
      return { game, credits };
    }
  }
  throw new Error(`No seed gave ${choice} success=${success}`);
}

describe.each([
  ['emergency_restart', EMERGENCY_RESTART],
  ['jury_rig', JURY_RIG],
])('repairing a failed engine by %s', (choice, config) => {
  it.each([true, false])(
    'wears the engine, costs no credits, and lets the ship fly on (success: %s)',
    async (success) => {
      const { game, credits } = repair(choice, success);

      expect(game.getShip().engine).toBe(ENGINE - config.ENGINE_COST);
      expect(game.getPlayer().credits).toBe(credits);
      expect(game.getOpenEncounter()).toBeNull();
      expect((await game.executeJump(1)).success).toBe(true);
    }
  );
});
