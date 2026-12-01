import { describe, expect, it } from 'vitest';

import { describeArrival } from '@features/station/arrivalUtils.js';

const base = {
  fee: 0,
  baseFee: 0,
  discount: 0,
  npcName: null,
  paid: 0,
  addedToDebt: 0,
  gift: null,
};

describe('describeArrival', () => {
  it('says nothing when not an arrival', () => {
    expect(describeArrival(null)).toEqual({ fee: null, gift: null });
  });

  it('names the fee and who discounted it', () => {
    expect(
      describeArrival({
        ...base,
        fee: 14,
        baseFee: 15,
        paid: 14,
        discount: 0.1,
        npcName: 'Dr. Sarah Kim',
      }).fee
    ).toBe('Docking fee ₡14 (10% off via Dr. Sarah Kim).');
  });

  it('claims no discount that rounding swallowed', () => {
    // Warm at a contested station: ceil(15 * 0.95) is still 15
    expect(
      describeArrival({
        ...base,
        fee: 15,
        baseFee: 15,
        paid: 15,
        discount: 0.05,
        npcName: 'Dr. Sarah Kim',
      }).fee
    ).toBe('Docking fee ₡15.');
  });

  it('reports a shortfall added to debt', () => {
    expect(
      describeArrival({
        ...base,
        fee: 15,
        baseFee: 15,
        paid: 6,
        addedToDebt: 9,
      }).fee
    ).toBe('Docking fee ₡15. ₡9 added to your debt.');
  });

  it('quotes Father Okonkwo with the gift', () => {
    expect(
      describeArrival({ ...base, gift: { qty: 2, line: 'Go well.' } }).gift
    ).toBe('Father Okonkwo gives you 2 units of medicine: "Go well."');
  });

  it('quotes him when there was no room', () => {
    expect(
      describeArrival({ ...base, gift: { qty: 0, line: 'No space.' } }).gift
    ).toBe('Father Okonkwo: "No space."');
  });
});
