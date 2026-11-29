import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { createRealGame } from '../test-utils.js';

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
