/**
 * Feature: danger-system, Property 8: Inspection Probability Scaling
 * Validates: Requirements 5.2, 5.12, 8.8
 */

import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { STAR_DATA } from '../../src/game/data/star-data.js';
import { DANGER_CONFIG } from '../../src/game/constants/danger.js';
import {
  COMMODITY_TYPES,
  RESTRICTED_GOODS_CONFIG,
} from '../../src/game/constants/economy.js';
import { createRealGame } from '../test-utils.js';

/**
 * Returns `baseState` with an empty hold and neutral factions. A `ship`,
 * `player`, or `player.factions` in `overrides` is merged over these defaults;
 * any other section replaces the whole one.
 *
 * @param {Object} baseState
 * @param {Object} overrides
 * @returns {Object}
 */
function createTestGameState(baseState, overrides = {}) {
  return {
    ...baseState,
    ...overrides,
    ship: {
      ...baseState.ship,
      cargo: [],
      ...overrides.ship,
    },
    player: {
      ...baseState.player,
      ...overrides.player,
      factions: {
        authorities: 0,
        traders: 0,
        outlaws: 0,
        civilians: 0,
        ...overrides.player?.factions,
      },
    },
  };
}

describe('Inspection Probability Scaling Properties', () => {
  it('should apply zone-specific base rates for inspection probability', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        (systemId) => {
          const zone = game.getDangerZone(systemId);
          const gameState = game.getState();

          const baseGameState = createTestGameState(gameState);

          const inspectionChance = game.calculateInspectionChance(
            systemId,
            baseGameState
          );

          const expectedBaseRate = DANGER_CONFIG.ZONES[zone].inspectionChance;

          // Sol and Alpha Centauri are core systems, which multiply the base
          // rate
          if (systemId !== 0 && systemId !== 1) {
            expect(inspectionChance).toBeCloseTo(expectedBaseRate, 5);
          } else {
            expect(inspectionChance).toBeCloseTo(
              expectedBaseRate *
                DANGER_CONFIG.CORE_SYSTEMS_INSPECTION_MULTIPLIER,
              5
            );
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply restricted goods modifier correctly', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        fc.integer({ min: 0, max: 5 }),
        (systemId, cargoCount) => {
          const zone = game.getDangerZone(systemId);
          const gameState = game.getState();

          const cargo = [];
          for (let i = 0; i < cargoCount; i++) {
            cargo.push({
              good: COMMODITY_TYPES[i % COMMODITY_TYPES.length],
              quantity: 1,
              purchasePrice: 10,
            });
          }

          const testGameState = createTestGameState(gameState, {
            ship: {
              cargo: cargo,
            },
          });

          const inspectionChance = game.calculateInspectionChance(
            systemId,
            testGameState
          );

          const zoneRestrictions =
            RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS[zone] || [];
          const coreRestrictions =
            systemId === 0 || systemId === 1
              ? RESTRICTED_GOODS_CONFIG.CORE_SYSTEM_RESTRICTED
              : [];
          const allRestricted = [...zoneRestrictions, ...coreRestrictions];
          const actualRestrictedCount = cargo.filter((item) =>
            allRestricted.includes(item.good)
          ).length;

          const baseRate = DANGER_CONFIG.ZONES[zone].inspectionChance;
          const coreMultiplier =
            systemId === 0 || systemId === 1
              ? DANGER_CONFIG.CORE_SYSTEMS_INSPECTION_MULTIPLIER
              : 1.0;
          const restrictedModifier =
            1 +
            actualRestrictedCount *
              DANGER_CONFIG.RESTRICTED_GOODS_INSPECTION_INCREASE;

          const expectedRate = baseRate * coreMultiplier * restrictedModifier;

          expect(inspectionChance).toBeCloseTo(expectedRate, 5);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should apply core systems multiplier correctly', () => {
    const game = createRealGame();

    // Sol and Alpha Centauri
    const coreSystems = [0, 1];

    for (const systemId of coreSystems) {
      const zone = game.getDangerZone(systemId);
      const gameState = game.getState();

      const baseGameState = createTestGameState(gameState);

      const inspectionChance = game.calculateInspectionChance(
        systemId,
        baseGameState
      );

      const expectedRate =
        DANGER_CONFIG.ZONES[zone].inspectionChance *
        DANGER_CONFIG.CORE_SYSTEMS_INSPECTION_MULTIPLIER;

      expect(inspectionChance).toBeCloseTo(expectedRate, 5);
    }
  });

  it('should apply faction reputation modifier correctly', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        fc.integer({ min: -100, max: 100 }),
        (systemId, authorityRep) => {
          const zone = game.getDangerZone(systemId);
          const gameState = game.getState();

          const testGameState = createTestGameState(gameState, {
            player: {
              factions: {
                authorities: authorityRep,
              },
            },
          });

          const inspectionChance = game.calculateInspectionChance(
            systemId,
            testGameState
          );

          const baseRate = DANGER_CONFIG.ZONES[zone].inspectionChance;
          const coreMultiplier =
            systemId === 0 || systemId === 1
              ? DANGER_CONFIG.CORE_SYSTEMS_INSPECTION_MULTIPLIER
              : 1.0;
          const factionModifier =
            1 +
            (authorityRep / 100) *
              DANGER_CONFIG.FACTION_REPUTATION_SCALES
                .AUTHORITY_INSPECTION_REDUCTION_SCALE;

          const expectedRate = baseRate * coreMultiplier * factionModifier;

          const clampedExpectedRate = Math.max(0, Math.min(1, expectedRate));

          expect(inspectionChance).toBeCloseTo(clampedExpectedRate, 5);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should clamp final probability to [0, 1] range', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        fc.integer({ min: 0, max: 10 }),
        fc.integer({ min: -100, max: 100 }),
        (systemId, restrictedGoodsCount, authorityRep) => {
          const gameState = game.getState();

          const cargo = [];
          for (let i = 0; i < restrictedGoodsCount; i++) {
            cargo.push({
              good: COMMODITY_TYPES[i % COMMODITY_TYPES.length],
              quantity: 1,
              purchasePrice: 10,
            });
          }

          const testGameState = createTestGameState(gameState, {
            ship: {
              cargo: cargo,
            },
            player: {
              factions: {
                authorities: authorityRep,
              },
            },
          });

          const inspectionChance = game.calculateInspectionChance(
            systemId,
            testGameState
          );

          expect(inspectionChance).toBeGreaterThanOrEqual(0);
          expect(inspectionChance).toBeLessThanOrEqual(1);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
