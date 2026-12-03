import { describe, it, expect } from 'vitest';
import { percentLossUnits } from '@game/utils/cargo-space.js';

describe('percentLossUnits', () => {
  it('rounds the share of a stack down', () => {
    expect(percentLossUnits(7, 20)).toBe(1);
    expect(percentLossUnits(4, 20)).toBe(0);
    expect(percentLossUnits(15, 50)).toBe(7);
  });

  it('does not lose a unit to float error', () => {
    expect(percentLossUnits(100, 29)).toBe(29);
  });
});
