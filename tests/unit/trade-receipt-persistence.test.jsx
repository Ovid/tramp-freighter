import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
} from '@testing-library/react';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { NOTIFICATION_CONFIG } from '../../src/components/ui-config.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Cole's withholding receipt stays until the next sale or panel close, not on
 * a timer, because players need time to read financial details.
 */
describe('Trade receipt persistence', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Cole withholding receipt persists after DEFAULT_SUCCESS_DURATION', () => {
    vi.useFakeTimers();

    const gsm = createRealGame();

    gsm.state.player.credits = 500;
    gsm.state.player.debt = 10000;
    gsm.state.player.currentSystem = 0; // Sol
    gsm.state.ship.cargo = [
      { good: 'electronics', qty: 10, buyPrice: 1, buySystem: 0, buyDate: 0 },
    ];

    const wrapper = createWrapper(gsm);
    render(<TradePanel onClose={() => {}} />, { wrapper });

    const sellButton = screen.getAllByText(/Sell 1/)[0];
    fireEvent.click(sellButton);

    const receipt = screen.getByText(/Cole's cut/);
    expect(receipt).toBeTruthy();

    // Past the time a success notification would dismiss itself
    act(() => {
      vi.advanceTimersByTime(
        NOTIFICATION_CONFIG.DEFAULT_SUCCESS_DURATION + 1000
      );
    });

    expect(screen.getByText(/Cole's cut/)).toBeTruthy();

    vi.useRealTimers();
    cleanup();
  });
});
