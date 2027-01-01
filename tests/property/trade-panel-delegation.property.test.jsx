import { describe, it, expect, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within,
} from '@testing-library/react';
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
  const goodIndex = fc.nat({ max: COMMODITY_TYPES.length - 1 });

  function renderTrade({ credits = 100000, cargo = [] }) {
    cleanup();
    const game = createRealGame();
    game.updateCredits(credits);
    game.updateCargo(cargo);
    const { container } = render(<TradePanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    return { game, container };
  }

  it('buys the good and the quantity on the button, at the price of the day', () => {
    fc.assert(
      fc.property(
        goodIndex,
        fc.constantFrom('Buy 1', 'Buy 10', 'Buy Max'),
        fc.integer({ min: 0, max: 20000 }),
        (index, label, credits) => {
          const { game, container } = renderTrade({ credits });
          const buyGood = vi.spyOn(game, 'buyGood');
          const good = COMMODITY_TYPES[index];
          const price = game.getCurrentSystemPrices()[good];
          const affordable = Math.floor(credits / price);
          const qty =
            { 'Buy 1': 1, 'Buy 10': 10 }[label] ?? Math.min(50, affordable);
          const button = screen.getAllByText(label)[index];

          fireEvent.click(button);

          const { player, ship } = game.getState();
          if (qty === 0 || qty > affordable) {
            expect(button).toBeDisabled();
            expect(buyGood).not.toHaveBeenCalled();
            expect(ship.cargo).toEqual([]);
            return;
          }
          // The manager reads the price itself, so the panel must not pass one
          expect(buyGood.mock.calls).toEqual([[good, qty]]);
          expect(ship.cargo.map((s) => [s.good, s.qty])).toEqual([[good, qty]]);
          expect(player.credits).toBe(credits - qty * price);
          expect(container.querySelectorAll('.cargo-stack')).toHaveLength(1);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('sells from the stack whose button was pressed', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            good: fc.constantFrom('grain', 'ore', 'parts'),
            qty: fc.integer({ min: 2, max: 10 }),
            buyPrice: fc.integer({ min: 1, max: 500 }),
            buySystem: fc.constantFrom(1, 4),
            buyDate: fc.constant(0),
          }),
          { minLength: 1, maxLength: 4 }
        ),
        fc.nat(),
        fc.boolean(),
        (cargo, pick, all) => {
          const { game } = renderTrade({ cargo });
          const index = pick % cargo.length;
          const { qty } = cargo[index];
          const sellGood = vi.spyOn(game, 'sellGood');

          const stack = document.querySelectorAll('.cargo-stack')[index];
          fireEvent.click(
            within(stack).getByText(all ? `Sell All (${qty})` : 'Sell 1')
          );

          expect(sellGood.mock.calls).toEqual([[index, all ? qty : 1]]);
        }
      ),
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

  it("says why a good can't be bought, for exactly those that can't", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1000 }), (credits) => {
        const { game, container } = renderTrade({ credits });
        const prices = game.getCurrentSystemPrices();
        const reasons = Array.from(
          container.querySelectorAll('.good-item'),
          (item) => item.querySelector('.validation-message.error')?.textContent
        );
        expect(reasons).toEqual(
          COMMODITY_TYPES.map((good) =>
            prices[good] > credits ? 'Insufficient credits' : undefined
          )
        );
      }),
      { numRuns: 100 }
    );
  });
});
