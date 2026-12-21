import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { RESTRICTED_GOODS_CONFIG } from '../../src/game/constants/economy.js';
import { createRealGame } from '../test-utils.js';

// Property: countRestrictedGoods counts only cargo restricted in the zone,
// plus the core-system list in core systems.
// Validates: docs/plans/2026-02-18-danger-gaps-design.md#3-countrestrictedgoods-fix-gap-4
describe('Restricted Goods Counting Properties', () => {
  it('should count zero restricted goods when cargo contains only unrestricted items for the zone', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(fc.constantFrom('safe', 'contested', 'dangerous'), (zone) => {
        const restricted =
          RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS[zone] || [];
        // Create cargo with only items NOT in restricted list
        const unrestricted = ['grain', 'ore'].filter(
          (g) => !restricted.includes(g)
        );
        if (unrestricted.length === 0) return true; // Skip if all goods restricted

        const cargo = unrestricted.map((good) => ({
          good,
          quantity: 5,
          purchasePrice: 10,
        }));

        const count = game.countRestrictedGoods(cargo, zone);
        return count === 0;
      }),
      { numRuns: 100 }
    );
  });

  it('should count restricted goods correctly for each zone', () => {
    const game = createRealGame();

    fc.assert(
      fc.property(fc.constantFrom('safe', 'contested', 'dangerous'), (zone) => {
        const restricted =
          RESTRICTED_GOODS_CONFIG.ZONE_RESTRICTIONS[zone] || [];
        if (restricted.length === 0) return true;

        // Create cargo with one restricted item
        const cargo = [
          { good: restricted[0], quantity: 5, purchasePrice: 10 },
          { good: 'grain', quantity: 3, purchasePrice: 8 },
        ];

        const count = game.countRestrictedGoods(cargo, zone);
        // Should count the restricted item but not grain (unless grain is restricted)
        const expectedCount = cargo.filter((item) =>
          restricted.includes(item.good)
        ).length;
        return count === expectedCount;
      }),
      { numRuns: 100 }
    );
  });

  it('should count core system restricted goods when in core systems', () => {
    const game = createRealGame();

    // Core systems (Sol=0, Alpha Centauri=1) restrict 'parts'
    const cargo = [
      { good: 'parts', quantity: 5, purchasePrice: 30 },
      { good: 'grain', quantity: 3, purchasePrice: 8 },
    ];

    // systemId 0 (Sol) is a core system
    const count = game.countRestrictedGoods(cargo, 'safe', 0);
    expect(count).toBe(1); // parts is restricted in core systems
  });
});
