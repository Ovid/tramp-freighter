import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { COMMODITY_TYPES } from '../../src/game/constants/economy.js';
import { formatCredits } from '../../src/game/utils/string-utils.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 24: Trade panel delegates to GameStateManager
 *
 * Validates: Requirements 26.1, 26.2, 26.3
 */
describe('Property 24: Trade panel delegates to GameCoordinator', () => {
  // XXX: nothing here logs an error, so this mock can only hide a new one
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should call game.buyGood when buying goods', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        let buyGoodCalled = false;
        let buyGoodArgs = null;
        const originalBuyGood = game.buyGood.bind(game);
        game.buyGood = (goodType, quantity, ...rest) => {
          buyGoodCalled = true;
          buyGoodArgs = { goodType, quantity, rest };
          return originalBuyGood(goodType, quantity);
        };

        render(<TradePanel onClose={() => {}} />, { wrapper });

        const buyButtons = screen.getAllByText(/Buy 1/);
        expect(buyButtons.length).toBeGreaterThan(0);

        fireEvent.click(buyButtons[0]);

        expect(buyGoodCalled).toBe(true);
        expect(buyGoodArgs).toBeTruthy();
        expect(buyGoodArgs.quantity).toBe(1);
        // The manager reads the price itself, so the panel must not pass one
        expect(buyGoodArgs.rest).toEqual([]);
      }),
      { numRuns: 100 }
    );
  });

  it('should call game.sellGood when selling goods', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.currentSystem = 0; // Sol
        game.state.ship.cargo = [
          {
            good: 'electronics',
            qty: 10,
            buyPrice: 100,
            buySystem: 0,
            buyDate: 0,
          },
        ];

        const wrapper = createWrapper(game);

        let sellGoodCalled = false;
        let sellGoodArgs = null;
        const originalSellGood = game.sellGood.bind(game);
        game.sellGood = (...args) => {
          sellGoodCalled = true;
          sellGoodArgs = args;
          return originalSellGood(...args);
        };

        render(<TradePanel onClose={() => {}} />, { wrapper });

        const sellButtons = screen.getAllByText(/Sell 1/);
        expect(sellButtons.length).toBeGreaterThan(0);

        fireEvent.click(sellButtons[0]);

        expect(sellGoodCalled).toBe(true);
        expect(sellGoodArgs).toEqual([0, 1]);
      }),
      { numRuns: 100 }
    );
  });

  it("shows the price the game trades each good at, on any day's market", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 400 }), (day) => {
        cleanup();
        const game = createRealGame();
        game.updateTime(day);
        game.updateLocation(0); // Sol, whose prices lock on arrival

        const { container } = render(<TradePanel onClose={() => {}} />, {
          wrapper: createWrapper(game),
        });

        const shown = Array.from(
          container.querySelectorAll('.good-price'),
          (el) => el.textContent.match(/₡[\d,]+/)[0]
        );
        const prices = game.getCurrentSystemPrices();
        expect(shown).toEqual(
          COMMODITY_TYPES.map((good) => formatCredits(prices[good]))
        );
      }),
      { numRuns: 100 }
    );
  });

  it('should subscribe to cargoChanged event', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.currentSystem = 0; // Sol
        game.state.player.credits = 10000;
        game.state.ship.cargo = [];

        const wrapper = createWrapper(game);

        const { container } = render(<TradePanel onClose={() => {}} />, {
          wrapper,
        });

        let cargoDisplay = container.querySelector('#cargo-stacks');
        expect(cargoDisplay.textContent).toContain('No cargo');

        const buyButtons = screen.getAllByText(/Buy 1/);
        fireEvent.click(buyButtons[0]);

        cargoDisplay = container.querySelector('#cargo-stacks');
        expect(cargoDisplay.textContent).not.toContain('No cargo');
      }),
      { numRuns: 100 }
    );
  });

  it('should not duplicate trade logic in component', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.currentSystem = 0; // Sol
        game.state.player.credits = 10;
        game.state.ship.cargo = []; // so only credits limit the purchase

        const wrapper = createWrapper(game);

        const { container } = render(<TradePanel onClose={() => {}} />, {
          wrapper,
        });

        const buy10Buttons = screen.getAllByText(/Buy 10/);
        expect(buy10Buttons.length).toBeGreaterThan(0);

        const firstBuy10Button = buy10Buttons[0];
        expect(firstBuy10Button.disabled).toBe(true);

        const validationMessages = container.querySelectorAll(
          '.validation-message.error'
        );
        expect(validationMessages.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 }
    );
  });
});
