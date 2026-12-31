import { describe, expect, it, vi } from 'vitest';
import * as fc from 'fast-check';

import { DOCKING_CONFIG } from '@game/constants/economy.js';
import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { calculateDockingFee } from '@game/state/managers/navigation.js';
import { createRealGame } from '../test-utils.js';

/**
 * Property: docking fee bounds and accounting
 * Validates: docs/plans/2026-11-30-npc-services-design.md#2-docking-fee
 * The fee is never negative or above the zone base, and credits paid plus
 * debt added always equal the fee.
 */
describe('Property: docking fee', () => {
  const zones = Object.keys(DOCKING_CONFIG.FEES);
  const discounts = Object.values(NPC_BENEFITS_CONFIG.TIER_DISCOUNTS);

  it('is the zone fee less the discount, rounded up', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...zones),
        fc.constantFrom(...discounts),
        (zone, d) => {
          const fee = calculateDockingFee(zone, d);
          // In whole percents, so the expected fee carries no float error
          const percentPaid = 100 - Math.round(d * 100);
          expect(fee).toBe(
            Math.ceil((DOCKING_CONFIG.FEES[zone] * percentPaid) / 100)
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('is fully accounted for', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'fee-property' });
    fc.assert(
      fc.property(
        fc.nat(100),
        fc.nat(50),
        fc.nat(1000),
        (credits, fee, debt) => {
          game.state.player.credits = credits;
          game.state.player.debt = debt;

          const { paid, addedToDebt } = game.debtManager.chargeStationFee(fee);

          expect(paid + addedToDebt).toBe(fee);
          expect(game.getPlayer().credits).toBe(credits - paid);
          expect(game.getPlayer().debt).toBe(debt + addedToDebt);
        }
      ),
      { numRuns: 100 }
    );
    vi.restoreAllMocks();
  });
});
