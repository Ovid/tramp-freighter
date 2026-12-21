import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';

import { NPC_BENEFITS_CONFIG } from '@game/constants/npcs.js';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

const SOL = 0;
const LUYTENS_STAR = 34;

describe("TradePanel with Zara's import bonus", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  const renderAtLuyten = () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'zara-panel' });
    game.npcManager.ensureNPCState('osman_luyten').rep = 30; // Friendly
    game.updateLocation(LUYTENS_STAR);
    game.updateCargo([
      { good: 'tritium', qty: 2, buyPrice: 1, buySystem: SOL, buyDate: 0 },
    ]);
    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    return game;
  };

  it('quotes the bonus price on an imported stack', () => {
    const game = renderAtLuyten();
    const market = game.getCurrentSystemPrices().tritium;
    const quoted = game.tradingManager.getSalePrice(0);
    expect(quoted).toBeGreaterThan(market);

    expect(
      screen.getByText(
        new RegExp(`Sell at: ₡${quoted.toLocaleString('en')}/unit`)
      )
    ).toBeTruthy();
  });

  it('quotes the bonus price on an imported hidden stack', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'zara-panel' });
    game.npcManager.ensureNPCState('osman_luyten').rep = 30; // Friendly
    game.updateLocation(LUYTENS_STAR);
    game.addUpgrade('smuggler_panels');
    const stack = { good: 'tritium', qty: 2, buyPrice: 1, buySystem: SOL };
    game.updateCargo([stack]);
    game.updateHiddenCargo([{ ...stack, buyDate: 0 }]);
    const quoted = game.tradingManager.getSalePrice(0);

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(
      within(document.getElementById('hidden-cargo-stacks')).getByText(
        new RegExp(`Sell at: ₡${quoted.toLocaleString('en')}/unit`)
      )
    ).toBeTruthy();
  });

  // Both holds share one row, so an unknown origin reads the same in each
  it('names an unknown purchase system in the hidden hold', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame({ seed: 'zara-panel' });
    game.updateLocation(LUYTENS_STAR);
    game.addUpgrade('smuggler_panels');
    const UNKNOWN_SYSTEM = 9999;
    game.updateHiddenCargo([
      {
        good: 'tritium',
        qty: 2,
        buyPrice: 1,
        buySystem: UNKNOWN_SYSTEM,
        buyDate: 0,
      },
    ]);

    render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(
      within(document.getElementById('hidden-cargo-stacks')).getByText(
        /in Unknown System/
      )
    ).toBeTruthy();
  });

  it('says who pays the bonus and how much', () => {
    renderAtLuyten();
    const percent = Math.round(
      NPC_BENEFITS_CONFIG.TIER_DISCOUNTS.friendly * 100
    );

    expect(
      screen.getByText(`Zara Osman pays +${percent}% for imports`)
    ).toBeTruthy();
  });
});
