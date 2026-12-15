import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act, render, screen, fireEvent, within } from '@testing-library/react';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { TRADE_CONFIG } from '@components/ui-config.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Pins a purchase through the panel as the player sees it: the displayed
// price is what is charged, and a blocked purchase shows the game's reason.
describe('TradePanel buy safety net', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    localStorage.clear();
    game = createRealGame();
    game.updateCargo([]);
  });

  const renderPanel = () =>
    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

  const firstGood = () => {
    const row = document.querySelector('.good-item');
    const name = row.querySelector('.good-name').textContent.toLowerCase();
    const price = Number(
      row.querySelector('.good-price').textContent.replace(/[^\d]/g, '')
    );
    return { row: within(row), name, price };
  };

  const cargoQty = (good) =>
    game
      .getShip()
      .cargo.filter((s) => s.good === good)
      .reduce((sum, s) => sum + s.qty, 0);

  it('Buy 1 charges exactly the displayed price and adds one unit', () => {
    game.updateCredits(10000);
    renderPanel();
    const { row, name, price } = firstGood();
    expect(price).toBeGreaterThan(0);

    fireEvent.click(row.getByRole('button', { name: 'Buy 1' }));

    expect(game.getPlayer().credits).toBe(10000 - price);
    expect(cargoQty(name)).toBe(1);
    expect(screen.getByText(/Bought at: ₡[\d.,\s]+\/unit/)).toHaveTextContent(
      `Qty: 1 | Bought at: ₡${price.toLocaleString('en')}/unit`
    );
  });

  it('the quick-buy button charges quantity times the displayed price', () => {
    game.updateCredits(10000);
    renderPanel();
    const { row, name, price } = firstGood();
    const qty = TRADE_CONFIG.QUICK_BUY_QUANTITY;

    fireEvent.click(row.getByRole('button', { name: `Buy ${qty}` }));

    expect(game.getPlayer().credits).toBe(10000 - qty * price);
    expect(cargoQty(name)).toBe(qty);
  });

  it('too few credits shows the insufficient-credits message and the purchase does not happen', () => {
    renderPanel();
    const { price } = firstGood();
    act(() => game.updateCredits(price - 1));

    const { row, name } = firstGood();
    expect(row.getByRole('alert')).toHaveTextContent('Insufficient credits');
    const buy = row.getByRole('button', { name: 'Buy 1' });
    expect(buy).toBeDisabled();
    fireEvent.click(buy);
    expect(game.getPlayer().credits).toBe(price - 1);
    expect(cargoQty(name)).toBe(0);
  });

  it('a full hold shows the cargo-capacity message and the purchase does not happen', () => {
    game.updateCredits(10000);
    const capacity = game.getShip().cargoCapacity;
    renderPanel();
    const { name: firstName } = firstGood();
    const filler = firstName === 'ore' ? 'grain' : 'ore';
    act(() => game.updateCargo([{ good: filler, qty: capacity, buyPrice: 1 }]));

    const { row, name } = firstGood();
    expect(row.getByRole('alert')).toHaveTextContent('Not enough cargo space');
    const buy = row.getByRole('button', { name: 'Buy 1' });
    expect(buy).toBeDisabled();
    fireEvent.click(buy);
    expect(game.getPlayer().credits).toBe(10000);
    expect(cargoQty(name)).toBe(0);
  });
});
