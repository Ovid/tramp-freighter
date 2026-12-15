import { describe, it, expect, beforeEach } from 'vitest';
import { render as rtlRender, screen, fireEvent } from '@testing-library/react';

import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

describe('TradePanel accessibility', () => {
  beforeEach(() => {
    game = createRealGame({ navigation: true });
    // Smuggler panels are what give the panel a hidden cargo section
    game.state.ship.upgrades = ['smuggler_panels'];
  });

  it('hidden cargo toggle button should have aria-expanded reflecting collapsed state', async () => {
    const { TradePanel } =
      await import('../../src/features/trade/TradePanel.jsx');
    render(<TradePanel onClose={() => {}} />);

    const toggleButton = screen.getByRole('button', { name: /show|hide/i });
    // Initially not collapsed, so aria-expanded should be true
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(toggleButton).toHaveAttribute(
      'aria-controls',
      'hidden-cargo-content'
    );

    // Click to collapse
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    // Click again to expand
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
  });
});
