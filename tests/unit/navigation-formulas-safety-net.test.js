import { describe, expect, it } from 'vitest';

import {
  calculateBaseJumpTime,
  getFuelPricePerPercent,
} from '../../src/game/utils/navigation-formulas.js';
import { STAR_DATA } from '../../src/game/data/star-data.js';

// Pins the fuel price bands and the jump-time formula wherever they live.
describe('getFuelPricePerPercent', () => {
  it('charges the core rate at Sol and Alpha Centauri', () => {
    expect(getFuelPricePerPercent(0, STAR_DATA)).toBe(20);
    expect(getFuelPricePerPercent(1, STAR_DATA)).toBe(20);
  });

  it('charges the inner rate under 4.5 LY outside the core', () => {
    // Alpha Centauri B: 4.41 LY, not a core system id
    expect(getFuelPricePerPercent(2, STAR_DATA)).toBe(30);
  });

  it('charges the mid-range rate from 4.5 LY up to 10 LY', () => {
    // Barnard's Star: 5.96 LY
    expect(getFuelPricePerPercent(4, STAR_DATA)).toBe(30);
  });

  it('charges the outer rate from 10 LY out', () => {
    // Epsilon Eridani: 10.53 LY
    expect(getFuelPricePerPercent(13, STAR_DATA)).toBe(50);
  });

  it('charges the inner rate for an unknown system', () => {
    expect(getFuelPricePerPercent(9999, STAR_DATA)).toBe(30);
  });
});

describe('calculateBaseJumpTime', () => {
  it('takes at least one day, even for no distance', () => {
    expect(calculateBaseJumpTime(0)).toBe(1);
    expect(calculateBaseJumpTime(0.5)).toBe(1);
  });

  it('takes half a day per light-year, rounded up', () => {
    expect(calculateBaseJumpTime(2)).toBe(1);
    expect(calculateBaseJumpTime(2.01)).toBe(2);
    expect(calculateBaseJumpTime(4.409)).toBe(3);
  });
});
