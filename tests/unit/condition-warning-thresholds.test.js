import { describe, it, expect } from 'vitest';
import { SHIP_CONFIG, FAILURE_CONFIG } from '../../src/game/constants.js';

// A failure that can strike before its warning shows takes the player by
// surprise, so each warning must start no later than its failure.
describe('Ship condition warnings', () => {
  const { HULL, ENGINE, LIFE_SUPPORT } =
    SHIP_CONFIG.CONDITION_WARNING_THRESHOLDS;

  it.each([
    ['hull', HULL, FAILURE_CONFIG.HULL_BREACH.CONDITION_THRESHOLD],
    ['engine', ENGINE, FAILURE_CONFIG.ENGINE_FAILURE.CONDITION_THRESHOLD],
    [
      'life support',
      LIFE_SUPPORT,
      FAILURE_CONFIG.LIFE_SUPPORT.CONDITION_THRESHOLD,
    ],
  ])('%s warns no later than it can fail', (_system, warning, failure) => {
    expect(warning).toBeGreaterThanOrEqual(failure);
  });
});
