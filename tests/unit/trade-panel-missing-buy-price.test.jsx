import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The game counts a missing buy price as 0 everywhere else, so the trade
// panel says 0 rather than "undefined".
describe('TradePanel stack with no recorded buy price', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.clear();
    game = createRealGame();
  });

  const renderPanel = () =>
    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

  it('shows a hold stack as bought at 0', () => {
    game.updateCargo([{ good: 'grain', qty: 2 }]);
    renderPanel();
    expect(screen.getByText(/Bought at:/)).toHaveTextContent(
      'Qty: 2 | Bought at: 0 ₡/unit'
    );
  });

  it('shows a hidden stack as bought at 0', () => {
    game.updateCargo([]);
    game.addUpgrade('smuggler_panels');
    game.updateHiddenCargo([{ good: 'grain', qty: 3 }]);
    renderPanel();
    expect(screen.getByText(/Bought at:/)).toHaveTextContent(
      'Qty: 3 | Bought at: 0 ₡/unit'
    );
  });
});
