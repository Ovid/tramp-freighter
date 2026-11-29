import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// Regression (issue #57): old saves hold mission cargo stripped of its
// missionId. No market prices it, so it must not offer a sale at "undefined".
describe('TradePanel unpriced cargo', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('shows no sell buttons or undefined price for unpriced cargo', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const gsm = createRealGame();
    gsm.state.ship.cargo = [
      { good: 'diplomatic_pouches', qty: 10, buyPrice: 0 },
    ];

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(gsm),
    });

    const stack = screen
      .getByText('Diplomatic Pouches')
      .closest('.cargo-stack');
    expect(stack.textContent).not.toContain('undefined');
    expect(within(stack).queryByText(/^Sell/)).toBeNull();
  });

  it('shows no undefined price for unpriced hidden cargo', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const gsm = createRealGame();
    gsm.state.ship.upgrades = ['smuggler_panels'];
    gsm.state.ship.cargo = [];
    gsm.state.ship.hiddenCargo = [
      { good: 'diplomatic_pouches', qty: 10, buyPrice: 0 },
    ];

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(gsm),
    });

    const section = document.getElementById('hidden-cargo-section');
    expect(within(section).getByText('Diplomatic Pouches')).toBeTruthy();
    expect(section.textContent).not.toContain('undefined');
  });
});
