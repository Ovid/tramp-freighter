import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { createRealGame } from '../test-utils.js';

// Property: salvage never pushes cargo over the hold's capacity.
// Validates: docs/plans/2026-03-02-uat-outstanding-fixes-design.md#fix-4-cargo-capacity-from-salvage-5556
describe('Salvage Cargo Cap Property Tests (#55/56)', () => {
  it('cargo should never exceed capacity after salvage for any qty/fill combo', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 50 }), // existing cargo qty
        fc.integer({ min: 1, max: 20 }), // salvage qty
        (existingQty, salvageQty) => {
          const gsm = createRealGame();
          const state = gsm.state;

          state.ship.cargo =
            existingQty > 0
              ? [
                  {
                    good: 'grain',
                    qty: existingQty,
                    buyPrice: 10,
                    buySystemName: 'Sol',
                  },
                ]
              : [];

          const outcome = {
            success: true,
            costs: {},
            rewards: {
              cargo: [
                {
                  good: 'parts',
                  qty: salvageQty,
                  buyPrice: 0,
                  buySystemName: 'Salvage',
                },
              ],
            },
            description: 'Salvaged parts.',
          };

          gsm.applyEncounterOutcome(outcome);

          const totalCargo = state.ship.cargo.reduce(
            (sum, item) => sum + item.qty,
            0
          );
          expect(totalCargo).toBeLessThanOrEqual(state.ship.cargoCapacity);
        }
      ),
      { numRuns: 100 }
    );
  });
});
