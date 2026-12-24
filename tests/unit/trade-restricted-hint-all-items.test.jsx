import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { SOL_SYSTEM_ID } from '../../src/game/constants/game.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * The hint shows only on the first restricted good, so it isn't repeated down
 * the list.
 */
describe('TradePanel restricted hint on all items', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('shows restricted hint only on first restricted item when not yet dismissed', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const gsm = createRealGame();
    gsm.state.player.currentSystem = SOL_SYSTEM_ID;

    const wrapper = createWrapper(gsm);
    render(<TradePanel onClose={() => {}} />, { wrapper });

    const badges = screen.getAllByText('RESTRICTED');
    expect(badges.length).toBe(2);

    const dismissButtons = screen.getAllByText('Got it');
    expect(dismissButtons.length).toBe(1);
  });
});
