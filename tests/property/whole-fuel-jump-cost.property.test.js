import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { SHIP_CONFIG } from '../../src/game/constants.js';
import { createRealGame } from '../test-utils.js';

// Property: a jump costs a whole number of fuel, the raw cost rounded up,
// never more than one unit above it.
// Validates: docs/plans/2026-12-05-fuel-units-design.md#whole-number-fuel
describe('Whole-number jump fuel cost (fuel units)', () => {
  const fuelQuirks = Object.keys(SHIP_CONFIG.QUIRKS).filter(
    (id) => SHIP_CONFIG.QUIRKS[id].effects.fuelConsumption !== undefined
  );
  const penalties = SHIP_CONFIG.ENGINE_CONDITION_PENALTIES;
  const efficientDrive =
    SHIP_CONFIG.UPGRADES.efficient_drive.effects.fuelConsumption;

  it('is whole, at least the raw cost, and less than raw + 1', () => {
    const game = createRealGame({ navigation: true });
    const nav = game.navigationSystem;
    const applyQuirks = game.applyQuirkModifiers.bind(game);

    fc.assert(
      fc.property(
        fc.double({ min: 0.1, max: 25, noNaN: true }),
        fc.integer({ min: 0, max: 100 }),
        fc.subarray(fuelQuirks),
        fc.constantFrom(1, efficientDrive),
        (distance, engine, quirks, upgrade) => {
          let raw = nav.calculateFuelCost(distance);
          if (engine < penalties.THRESHOLD) {
            raw *= penalties.FUEL_PENALTY_MULTIPLIER;
          }
          for (const q of quirks) {
            raw *= SHIP_CONFIG.QUIRKS[q].effects.fuelConsumption;
          }
          raw *= upgrade;

          const cost = nav.calculateFuelCostWithCondition(
            distance,
            engine,
            applyQuirks,
            quirks,
            upgrade
          );

          expect(Number.isInteger(cost)).toBe(true);
          expect(cost).toBeGreaterThanOrEqual(raw);
          expect(cost).toBeLessThan(raw + 1);
        }
      ),
      { numRuns: 200 }
    );
  });
});
