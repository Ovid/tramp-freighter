import { describe, it, expect } from 'vitest';
import { toPercent } from '@game/utils/string-utils.js';

describe('toPercent', () => {
  it('rounds away floating-point noise', () => {
    // 1 - 0.95 is 0.050000000000000044, so a raw * 100 shows 5.000000000000004
    expect(toPercent(1 - 0.95)).toBe(5);
  });

  it('rounds to the nearest whole percent', () => {
    expect(toPercent(0.125)).toBe(13);
    expect(toPercent(0.124)).toBe(12);
  });
});
