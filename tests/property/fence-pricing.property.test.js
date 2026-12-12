/**
 * Property-based tests for black-market fence pricing
 *
 * Feature: black-market-fence, Property 1: Fence markup
 * Validates: docs/plans/2026-12-03-black-market-fence-design.md (Rules: Markup)
 */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';

import { BLACK_MARKET_CONFIG } from '@game/constants.js';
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
  // Feature: black-market-fence, Property 2: Fence authority cost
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
  // Feature: black-market-fence, Property 3: Fence pays at least the sale price
  it('is never below the normal sale price when a quote exists', () => {
    const game = createRealGame({ seed: 'fence-property' });
    fc.assert(
      fc.property(
        fc.integer({ min: -100, max: 100 }),
        fc.constantFrom('electronics', 'parts', 'medicine', 'tritium'),
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        fc.integer({ min: 0, max: STAR_DATA.length - 1 }),
        (outlaws, good, here, boughtAt) => {
          game.state.player.factions.outlaws = outlaws;
          game.updateLocation(here);
          game.updateCargo([
            { good, qty: 3, buyPrice: 1, buySystem: boughtAt },
          ]);
          const quote = game.tradingManager.getFenceQuote(0, 3);
          if (quote) {
            expect(quote.pricePerUnit).toBeGreaterThanOrEqual(
              game.tradingManager.getSalePrice(0)
            );
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
