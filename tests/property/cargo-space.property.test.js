import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  cargoValue,
  tradeCargoUsed,
  passengerCargoUsed,
  passengerSpace,
  hasTradeCargo,
} from '@game/utils/cargo-space.js';

const stackArb = fc.record({
  good: fc.constantFrom('grain', 'ore', 'medicine', 'electronics'),
  qty: fc.integer({ min: 0, max: 100 }),
  buyPrice: fc.integer({ min: 0, max: 500 }),
});

/**
 * Feature: ship-personality, Property 7: Cargo Manifest Value Calculation
 * Validates: Requirements 5.3
 * Feature: ship-personality, Property 8: Cargo Manifest Total Calculations
 * Validates: Requirements 5.4, 5.5
 */
describe('Property: cargo hold rules', () => {
  it('a stack is worth its quantity times its buy price', () => {
    fc.assert(
      fc.property(stackArb, (stack) => {
        expect(cargoValue([stack])).toBe(stack.qty * stack.buyPrice);
      }),
      { numRuns: 100 }
    );
  });

  it('hold totals are the sums of the stacks', () => {
    fc.assert(
      fc.property(fc.array(stackArb, { maxLength: 10 }), (cargo) => {
        const units = cargo.reduce((sum, s) => sum + s.qty, 0);
        const value = cargo.reduce((sum, s) => sum + cargoValue([s]), 0);
        expect(tradeCargoUsed(cargo)).toBe(units);
        expect(cargoValue(cargo)).toBe(value);
      }),
      { numRuns: 100 }
    );
  });
});

describe('cargo-space edge cases', () => {
  it('a stack with no buy price counts as worth 0, not NaN', () => {
    expect(
      cargoValue([
        { good: 'ore', qty: 5 },
        { good: 'grain', qty: 2, buyPrice: 10 },
      ])
    ).toBe(20);
  });

  it('a missing hold or mission list counts as empty', () => {
    expect(cargoValue(undefined)).toBe(0);
    expect(tradeCargoUsed(null)).toBe(0);
    expect(passengerCargoUsed(undefined)).toBe(0);
    expect(hasTradeCargo(undefined, 20)).toBe(false);
  });

  it('only passenger missions take hold space, as much as they ask for', () => {
    const missions = [
      { type: 'passenger', requirements: { cargoSpace: 3 } },
      { type: 'delivery', requirements: { cargoSpace: 9 } },
      { type: 'passenger', requirements: {} },
    ];
    expect(passengerSpace(missions[0])).toBe(3);
    expect(passengerSpace(missions[1])).toBe(0);
    expect(passengerCargoUsed(missions)).toBe(3);
  });

  it('empty stacks are not trade cargo', () => {
    expect(hasTradeCargo([{ good: 'ore', qty: 0, buyPrice: 5 }], 20)).toBe(
      false
    );
    // One unit at 20% rounds down to nothing; five is the first that pays
    expect(hasTradeCargo([{ good: 'ore', qty: 5, buyPrice: 5 }], 20)).toBe(
      true
    );
  });
});
