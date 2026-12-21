import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { FinancePanel } from '@features/finance/FinancePanel.jsx';
import { COLE_DEBT_CONFIG } from '@game/constants/npcs.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The panel holds no payment rule of its own, so each tier button follows
// whatever the game's check answers, even an answer it could not predict
describe('FinancePanel follows the game check', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('turns every tier button off when the game check refuses it', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    game.state.player.credits = 1000000;
    game.state.player.debt = 50000;
    vi.spyOn(game, 'validateDebtPayment').mockReturnValue({
      valid: false,
      reason: 'Refused by the game',
    });

    render(<FinancePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    for (const amount of COLE_DEBT_CONFIG.PAYMENT_TIERS) {
      expect(
        screen.getByRole('button', {
          name: new RegExp(`^Pay ₡${amount.toLocaleString('en')}\\b`),
        })
      ).toBeDisabled();
    }
  });
});
