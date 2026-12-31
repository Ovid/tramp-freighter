/**
 * Feature: danger-system, Property 2: Zone-Specific Encounter Rates
 * Validates: Requirements 1.4, 1.5, 1.6, 1.7, 1.8, 1.9
 *
 * Only the pirate rates are checked here. The inspection rates (1.7-1.9) are
 * checked in inspection-probability-scaling.property.test.js.
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { DANGER_CONFIG } from '../../src/game/constants/danger.js';
import { createRealGame } from '../test-utils.js';

describe('Zone-Specific Encounter Rates Properties', () => {
  it('should have higher base pirate rates in dangerous zones than safe zones', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        (systemId) => {
          const zone = game.getDangerZone(systemId);
          const baseRate = game.calculatePirateEncounterChance(
            systemId,
            game.getState()
          );

          if (zone === 'safe') {
            expect(baseRate).toBeCloseTo(
              DANGER_CONFIG.ZONES.safe.pirateChance,
              5
            );
          } else if (zone === 'contested') {
            expect(baseRate).toBeCloseTo(
              DANGER_CONFIG.ZONES.contested.pirateChance,
              5
            );
          } else if (zone === 'dangerous') {
            expect(baseRate).toBeCloseTo(
              DANGER_CONFIG.ZONES.dangerous.pirateChance,
              5
            );
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should have dangerous zones with higher pirate rates than safe zones', () => {
    const safeRate = DANGER_CONFIG.ZONES.safe.pirateChance;
    const contestedRate = DANGER_CONFIG.ZONES.contested.pirateChance;
    const dangerousRate = DANGER_CONFIG.ZONES.dangerous.pirateChance;

    expect(dangerousRate).toBeGreaterThan(contestedRate);
    expect(contestedRate).toBeGreaterThan(safeRate);
  });
});
