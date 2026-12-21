import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import {
  getAvailableUpgrades,
  getInstalledUpgrades,
  calculateCreditsAfterPurchase,
} from '../../src/features/upgrades/upgradesUtils.js';
import { SHIP_CONFIG } from '../../src/game/constants/ship.js';
import { formatShipEffects } from '../../src/game/utils/ship-effects.js';

/**
 * Feature: react-migration, Property 36: Utility functions are pure
 *
 * Validates that upgrade utility functions are pure (no side effects, same inputs produce same outputs).
 *
 * Validates: Requirements 15.1, 15.2, 15.3, 15.4, 15.5
 */
describe('Property: Upgrade utility functions are pure', () => {
  it('formatShipEffects should be pure - same inputs produce same outputs', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.keys(SHIP_CONFIG.UPGRADES)),
        (upgradeId) => {
          const upgrade = SHIP_CONFIG.UPGRADES[upgradeId];
          const effects = upgrade.effects;

          // Call function twice with same inputs
          const result1 = formatShipEffects(effects);
          const result2 = formatShipEffects(effects);

          // Results should be identical
          expect(result1).toEqual(result2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('formatShipEffects should return array of strings', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.keys(SHIP_CONFIG.UPGRADES)),
        (upgradeId) => {
          const upgrade = SHIP_CONFIG.UPGRADES[upgradeId];
          const result = formatShipEffects(upgrade.effects);

          expect(Array.isArray(result)).toBe(true);
          result.forEach((item) => {
            expect(typeof item).toBe('string');
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('getAvailableUpgrades should be pure - same inputs produce same outputs', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...Object.keys(SHIP_CONFIG.UPGRADES)), {
          maxLength: 5,
        }),
        (installedUpgrades) => {
          const state = {
            ship: { upgrades: installedUpgrades },
          };

          // Call function twice with same inputs
          const result1 = getAvailableUpgrades(state);
          const result2 = getAvailableUpgrades(state);

          // Results should be identical
          expect(result1).toEqual(result2);

          // State should not be modified
          expect(state.ship.upgrades).toEqual(installedUpgrades);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('getAvailableUpgrades should exclude installed upgrades', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...Object.keys(SHIP_CONFIG.UPGRADES)), {
          minLength: 1,
          maxLength: 5,
        }),
        (installedUpgrades) => {
          const state = {
            ship: { upgrades: installedUpgrades },
          };

          const available = getAvailableUpgrades(state);

          // No installed upgrade should be in available list
          installedUpgrades.forEach((upgradeId) => {
            expect(available).not.toContain(upgradeId);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('getInstalledUpgrades should be pure - same inputs produce same outputs', () => {
    fc.assert(
      fc.property(
        fc.array(fc.constantFrom(...Object.keys(SHIP_CONFIG.UPGRADES)), {
          maxLength: 5,
        }),
        (installedUpgrades) => {
          const state = {
            ship: { upgrades: installedUpgrades },
          };

          // Call function twice with same inputs
          const result1 = getInstalledUpgrades(state);
          const result2 = getInstalledUpgrades(state);

          // Results should be identical
          expect(result1).toEqual(result2);

          // State should not be modified
          expect(state.ship.upgrades).toEqual(installedUpgrades);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('calculateCreditsAfterPurchase should be pure - same inputs produce same outputs', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.keys(SHIP_CONFIG.UPGRADES)),
        fc.integer({ min: 0, max: 100000 }),
        (upgradeId, currentCredits) => {
          // Call function twice with same inputs
          const result1 = calculateCreditsAfterPurchase(
            upgradeId,
            currentCredits
          );
          const result2 = calculateCreditsAfterPurchase(
            upgradeId,
            currentCredits
          );

          // Results should be identical
          expect(result1).toBe(result2);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('calculateCreditsAfterPurchase should return correct amount', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...Object.keys(SHIP_CONFIG.UPGRADES)),
        fc.integer({ min: 1000, max: 100000 }),
        (upgradeId, currentCredits) => {
          const upgrade = SHIP_CONFIG.UPGRADES[upgradeId];
          const result = calculateCreditsAfterPurchase(
            upgradeId,
            currentCredits
          );

          expect(result).toBe(currentCredits - upgrade.cost);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('calculateCreditsAfterPurchase should handle invalid upgrade ID', () => {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 1, maxLength: 20 })
          .filter((id) => !SHIP_CONFIG.UPGRADES[id]),
        fc.integer({ min: 0, max: 100000 }),
        (invalidId, currentCredits) => {
          const result = calculateCreditsAfterPurchase(
            invalidId,
            currentCredits
          );

          // Should return unchanged credits for invalid ID
          expect(result).toBe(currentCredits);
        }
      ),
      { numRuns: 100 }
    );
  });
});
