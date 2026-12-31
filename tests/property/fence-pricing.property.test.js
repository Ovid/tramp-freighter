/**
 * Properties: fence markup, authority cost, and a quote never below the
 * normal sale price
 * Validates: docs/plans/2026-12-03-black-market-fence-design.md#rules
 */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';

import { BLACK_MARKET_CONFIG } from '@game/constants/economy.js';
import { STAR_DATA } from '@game/data/star-data.js';
import {
  fenceAuthorityCost,
  fenceMultiplier,
} from '@game/utils/black-market.js';
import { createRealGame } from '../test-utils.js';

const { FENCE_MIN_MULTIPLIER, FENCE_MAX_MULTIPLIER } = BLACK_MARKET_CONFIG;

describe('Fence markup', () => {
  it('is null at 0 or below, never falls as standing rises, and stays within [min, max]', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 100 }),
        fc.integer({ min: -100, max: 100 }),
        (a, b) => {
          const [low, high] = a <= b ? [a, b] : [b, a];
          const lowM = fenceMultiplier(low);
          const highM = fenceMultiplier(high);

          if (low <= 0) expect(lowM).toBeNull();
          if (high <= 0) {
            expect(highM).toBeNull();
            return;
          }
          expect(highM).toBeGreaterThanOrEqual(FENCE_MIN_MULTIPLIER);
          expect(highM).toBeLessThanOrEqual(FENCE_MAX_MULTIPLIER);
          if (lowM !== null) expect(highM).toBeGreaterThanOrEqual(lowM);
        }
      ),
      { numRuns: 200 }
    );
  });

  it('reaches the maximum at +100', () => {
    expect(fenceMultiplier(100)).toBeCloseTo(FENCE_MAX_MULTIPLIER);
  });
});

describe('Fence authority cost', () => {
  it('is at least 1, never falls as units rise, and rounds up', () => {
    const per = BLACK_MARKET_CONFIG.FENCE_UNITS_PER_AUTHORITY_POINT;
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }),
        fc.integer({ min: 0, max: 1000 }),
        (units, extra) => {
          const cost = fenceAuthorityCost(units);
          expect(cost).toBeGreaterThanOrEqual(1);
          expect(cost).toBe(Math.ceil(units / per));
          expect(fenceAuthorityCost(units + extra)).toBeGreaterThanOrEqual(
            cost
          );
        }
      ),
      { numRuns: 200 }
    );
  });
});

describe('Fence quote against the sale price', () => {
  it('exists for every restricted import, and is never below the normal sale price', () => {
    const game = createRealGame({ seed: 'fence-property' });
    const systems = STAR_DATA.map((star) => star.id);
    // Only a restricted good has a fence, and too few random picks are one
    const markets = systems.flatMap((here) =>
      ['electronics', 'parts', 'medicine', 'tritium']
        .filter((good) => game.tradingManager.isGoodRestricted(good, here))
        .map((good) => ({ here, good }))
    );
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),
        fc.constantFrom(...markets),
        fc.constantFrom(...systems),
        (outlaws, { here, good }, boughtAt) => {
          fc.pre(boughtAt !== here);
          game.state.player.factions.outlaws = outlaws;
          game.updateLocation(here);
          game.updateCargo([
            { good, qty: 3, buyPrice: 1, buySystem: boughtAt },
          ]);
          const quote = game.tradingManager.getFenceQuote(0, 3);
          expect(quote).not.toBeNull();
          expect(quote.pricePerUnit).toBeGreaterThanOrEqual(
            game.tradingManager.getSalePrice(0)
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
