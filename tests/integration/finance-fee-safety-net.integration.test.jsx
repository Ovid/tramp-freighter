import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { FinancePanel } from '../../src/features/finance/FinancePanel';
import { COLE_DEBT_CONFIG } from '../../src/game/constants/npcs.js';
import { createRealGame } from '../test-utils.js';

// Pins that the fee FinancePanel shows on each payment button is the fee the
// payment then charges, inside and outside the early-repayment window.
const credits = (g) => g.getState().player.credits;
const debt = (g) => g.getState().player.debt;

// Reads "Pay ₡5,000 (+₡500 fee)" or "Pay All (₡10,000 +₡1,000 fee)" as numbers.
const parseLabel = (text) => {
  // The separator follows the locale: ',', '.' or a space (ADR 0009)
  const nums = [...text.matchAll(/₡(\d{1,3}(?:[.,\s]\d{3})*)/g)].map((m) =>
    Number(m[1].replace(/\D/g, ''))
  );
  return { amount: nums[0], fee: nums[1] ?? 0 };
};

describe('Finance fee safety net', () => {
  let game;

  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    game = createRealGame();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const renderPanel = () =>
    render(
      <GameProvider game={game}>
        <FinancePanel onClose={() => {}} />
      </GameProvider>
    );

  const payButton = (amount) =>
    screen.getByRole('button', {
      name: new RegExp(`^Pay ₡${amount.toLocaleString('en')}\\b`),
    });
  const payAllButton = () => screen.getByRole('button', { name: /^Pay All/ });

  const expectChargedAsShown = (button) => {
    const shown = parseLabel(button.textContent);
    const c0 = credits(game);
    const d0 = debt(game);
    fireEvent.click(button);
    expect(d0 - debt(game)).toBe(shown.amount);
    expect(c0 - credits(game)).toBe(shown.amount + shown.fee);
    return shown;
  };

  describe('inside the early-repayment window', () => {
    beforeEach(() => {
      expect(game.borrowFromCole(1000).success).toBe(true);
    });

    it.each(COLE_DEBT_CONFIG.PAYMENT_TIERS)(
      'the Pay ₡%i button charges the fee it shows',
      (tier) => {
        game.updateCredits(50000);
        renderPanel();
        const shown = expectChargedAsShown(payButton(tier));
        expect(shown.fee).toBeGreaterThan(0);
      }
    );

    it('Pay All charges the amount and fee it shows when credits are the limit', () => {
      game.updateCredits(12340);
      renderPanel();
      const shown = expectChargedAsShown(payAllButton());
      expect(shown.fee).toBeGreaterThan(0);
      expect(shown.amount).toBeLessThan(12340);
    });

    it('a tier button is disabled when credits cover the amount but not the fee', () => {
      game.updateCredits(1000);
      renderPanel();
      expect(payButton(1000)).toBeDisabled();
    });
  });

  describe('outside the early-repayment window', () => {
    it('payment buttons show no fee and charge only the amount', () => {
      game.updateCredits(50000);
      renderPanel();
      expect(payButton(5000).textContent).not.toMatch(/fee/);
      const shown = expectChargedAsShown(payButton(5000));
      expect(shown.fee).toBe(0);
    });

    it('Pay All shows no fee and charges only the amount', () => {
      game.updateCredits(12340);
      renderPanel();
      expect(payAllButton().textContent).not.toMatch(/fee/);
      const shown = expectChargedAsShown(payAllButton());
      expect(shown).toEqual({ amount: 12340, fee: 0 });
    });
  });
});
