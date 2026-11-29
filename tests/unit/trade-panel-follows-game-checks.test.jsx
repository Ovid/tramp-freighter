import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { TradePanel } from '@features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The panel holds no trade rule of its own, so its buttons follow whatever
// the game's checks answer, even an answer the panel could not predict.
describe('TradePanel follows the game checks', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function smugglerAtSol() {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.player.credits = 10000;
    game.state.ship.upgrades.push('smuggler_panels');
    game.state.ship.cargo = [{ good: 'grain', qty: 8, buyPrice: 10 }];
    game.state.ship.hiddenCargo = [{ good: 'ore', qty: 4, buyPrice: 10 }];
    return game;
  }

  it('turns every trade button off when the game refuses it', () => {
    const game = smugglerAtSol();
    const refusal = { valid: false, reason: 'refused' };
    vi.spyOn(game, 'validateBuy').mockReturnValue(refusal);
    vi.spyOn(game, 'validateSell').mockReturnValue(refusal);
    vi.spyOn(game, 'validateMoveToHidden').mockReturnValue(refusal);
    vi.spyOn(game, 'validateMoveToRegular').mockReturnValue(refusal);

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const trade = screen.getAllByRole('button', {
      name: /^(Buy|Sell|Move to)/,
    });
    expect(trade.length).toBeGreaterThan(0);
    trade.forEach((button) => expect(button).toBeDisabled());
  });

  it('shows the reason when the game refuses a click the panel allowed', () => {
    const game = smugglerAtSol();
    vi.spyOn(game, 'buyGood').mockReturnValue({
      success: false,
      reason: 'Refused by the game',
    });

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Buy 1' })[0]);

    expect(screen.getByText('Refused by the game')).toBeInTheDocument();
  });

  it('moves only what the game says still fits in the hidden hold', () => {
    const game = smugglerAtSol();
    vi.spyOn(game, 'getHiddenCargoRemaining').mockReturnValue(3);
    const move = vi.spyOn(game, 'moveToHiddenCargo');

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Move to Hidden' }));

    expect(move).toHaveBeenCalledWith(0, 3);
  });

  it('buys the most the game says the player can take', () => {
    const game = smugglerAtSol();
    vi.spyOn(game, 'getMaxBuyQuantity').mockReturnValue(2);
    const buy = vi.spyOn(game, 'buyGood');

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Buy Max' })[0]);

    expect(buy).toHaveBeenCalledWith(expect.any(String), 2);
  });
});
