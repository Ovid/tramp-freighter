import { describe, it, expect } from 'vitest';
import { hasTradeCargo, percentLossUnits } from '@game/utils/cargo-space.js';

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

describe('hasTradeCargo', () => {
  const job = {
    good: 'prohibited_tech',
    qty: 50,
    buyPrice: 0,
    missionId: 'job_1',
  };

  it('does not count job cargo', () => {
    expect(hasTradeCargo([job], 20)).toBe(false);
  });

  it('needs a trade stack big enough to lose a unit at the percent', () => {
    expect(
      hasTradeCargo([job, { good: 'grain', qty: 4, buyPrice: 10 }], 20)
    ).toBe(false);
    expect(
      hasTradeCargo([job, { good: 'grain', qty: 5, buyPrice: 10 }], 20)
    ).toBe(true);
    expect(hasTradeCargo([{ good: 'grain', qty: 9, buyPrice: 10 }], 10)).toBe(
      false
    );
  });
});
