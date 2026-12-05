import { describe, it, expect } from 'vitest';
import { pirateCargoValue } from '@game/utils/danger-utils.js';

const job = (id, credits) => ({
  id,
  type: 'delivery',
  title: id,
  requirements: { destination: 1 },
  rewards: { credits },
});

describe('pirateCargoValue', () => {
  it('values trade cargo at what the player paid', () => {
    const cargo = [
      { good: 'grain', qty: 10, buyPrice: 100 },
      { good: 'tritium', qty: 2, buyPrice: 500 },
    ];
    expect(pirateCargoValue(cargo, [])).toBe(2000);
  });

  it('values a job stack at the job pay', () => {
    const cargo = [
      { good: 'sealed_package', qty: 5, buyPrice: 0, missionId: 'm1' },
    ];
    expect(pirateCargoValue(cargo, [job('m1', 2500)])).toBe(2500);
  });

  it('counts a job split across two stacks once', () => {
    const cargo = [
      { good: 'sealed_package', qty: 3, buyPrice: 0, missionId: 'm1' },
      { good: 'sealed_package', qty: 2, buyPrice: 0, missionId: 'm1' },
    ];
    expect(pirateCargoValue(cargo, [job('m1', 2500)])).toBe(2500);
  });

  it('counts a stack whose job is no longer active as nothing', () => {
    const cargo = [
      { good: 'sealed_package', qty: 5, buyPrice: 0, missionId: 'gone' },
    ];
    expect(pirateCargoValue(cargo, [job('m1', 2500)])).toBe(0);
  });
});
