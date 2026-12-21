import { describe, expect, it } from 'vitest';

import { BLACK_MARKET_CONFIG } from '@game/constants/economy.js';
import { FACTION_CONFIG } from '@game/constants/danger.js';
import { fenceMultiplier } from '@game/utils/black-market.js';
import {
  calculateAbandonFee,
  ceilCredits,
  floorCredits,
} from '@game/utils/credits.js';

describe('Credit rounding', () => {
  it('floors a whole-number product that floats just below it', () => {
    // The 1.32x markup at outlaw standing 15 computes as 1.3199999999999998
    expect(floorCredits(25 * fenceMultiplier(15))).toBe(33);
  });

  it('ceils a whole-number product that floats just above it', () => {
    // 0.1 × 3 × 10 is 3.0000000000000004 in floating point
    expect(ceilCredits(0.1 * 3 * 10)).toBe(3);
  });

  it('prices every fence sale exactly as the design formula says', () => {
    // Exact in integers: markup = (MIN×100·MAX + standing×100·(MAX−MIN)) / (100·MAX)
    const { FENCE_MIN_MULTIPLIER, FENCE_MAX_MULTIPLIER } = BLACK_MARKET_CONFIG;
    const min = Math.round(FENCE_MIN_MULTIPLIER * 100);
    const spread = Math.round(FENCE_MAX_MULTIPLIER * 100) - min;
    const scale = 100 * FACTION_CONFIG.MAX;
    const wrong = [];
    for (let standing = 1; standing <= FACTION_CONFIG.MAX; standing++) {
      for (let price = 1; price <= 3000; price++) {
        const exact = Math.floor(
          (price * (min * FACTION_CONFIG.MAX + standing * spread)) / scale
        );
        if (floorCredits(price * fenceMultiplier(standing)) !== exact) {
          wrong.push({ standing, price });
        }
      }
    }
    expect(wrong).toEqual([]);
  });
});

describe('calculateAbandonFee', () => {
  it('is 10% of the pay, rounded up', () => {
    expect(calculateAbandonFee(3205, 1000)).toBe(321);
  });

  it('is nothing for a job that pays nothing', () => {
    expect(calculateAbandonFee(0, 1000)).toBe(0);
  });

  it('is never more than the player holds', () => {
    expect(calculateAbandonFee(3200, 100)).toBe(100);
  });
});
