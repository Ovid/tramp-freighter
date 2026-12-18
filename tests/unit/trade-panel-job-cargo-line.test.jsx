import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('TradePanel job cargo line', () => {
  let game;

  beforeEach(() => {
    localStorage.clear();
    game = createRealGame();
  });

  const renderPanel = () =>
    render(<TradePanel onClose={() => {}} />, { wrapper: createWrapper(game) });

  // Job cargo was never bought, so it has no purchase line at all
  it('shows only the quantity for job cargo', () => {
    game.updateCargo([
      { good: 'sealed_package', qty: 1, buyPrice: 0, missionId: 'm1' },
    ]);
    renderPanel();
    expect(screen.getByText('Qty: 1')).toBeInTheDocument();
    expect(screen.queryByText(/Bought at:/)).toBeNull();
  });
});
