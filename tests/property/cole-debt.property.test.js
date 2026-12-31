import { describe, it, beforeEach, afterEach, vi } from 'vitest';
import fc from 'fast-check';
import { COLE_DEBT_CONFIG } from '../../src/game/constants/npcs.js';
import { DebtManager } from '../../src/game/state/managers/debt.js';
import { buildDebtCapabilities, createRealGame } from '../test-utils.js';

/**
 * Property: Cole debt invariants
 *
 * Validates: docs/plans/2026-02-21-cole-debt-system-design.md#debt-invariants
 */
describe('Cole Debt System Properties', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
  it('heat is always clamped to 0-100', () => {
    fc.assert(
      fc.property(fc.integer({ min: -200, max: 200 }), (delta) => {
        const gsm = createRealGame();
        const dm = new DebtManager(buildDebtCapabilities(gsm));

        dm.updateHeat(delta);

        const heat = gsm.state.player.finance.heat;
        return heat >= 0 && heat <= 100;
      }),
      { numRuns: 100 }
    );
  });

  it('withholding equals ceil of revenue times lien rate (pure penalty, not capped at debt)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100000 }),
        fc.integer({ min: 1, max: 100000 }),
        fc.integer({ min: 0, max: 100 }),
        (revenue, debt, heat) => {
          const gsm = createRealGame();
          gsm.state.player.debt = debt;
          gsm.state.player.finance.heat = Math.min(heat, 100);
          const dm = new DebtManager(buildDebtCapabilities(gsm));

          const lienRate = dm.getLienRate();
          const { withheld } = dm.calculateWithholding(revenue);

          return withheld === Math.ceil(revenue * lienRate) && withheld >= 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('payment never makes debt negative', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50000 }),
        fc.integer({ min: 1, max: 100000 }),
        (payment, initialDebt) => {
          const gsm = createRealGame();
          gsm.state.player.debt = initialDebt;
          gsm.state.player.credits = payment;
          const dm = new DebtManager(buildDebtCapabilities(gsm));

          dm.makePayment(payment);

          return gsm.state.player.debt >= 0;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('borrowing adds the amount borrowed to the debt', () => {
    fc.assert(
      fc.property(
        fc.integer({
          min: COLE_DEBT_CONFIG.MIN_DRAW,
          max: COLE_DEBT_CONFIG.DEFAULT_DRAW,
        }),
        (amount) => {
          const gsm = createRealGame();
          const initialDebt = gsm.state.player.debt;
          const dm = new DebtManager(buildDebtCapabilities(gsm));

          return (
            dm.borrow(amount).success &&
            gsm.state.player.debt === initialDebt + amount
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
