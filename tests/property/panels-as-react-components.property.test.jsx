import { describe, it, expect } from 'vitest';
import { act, render, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { COMMODITY_TYPES } from '@game/constants/economy.js';
import { goodName } from '@game/utils/display-names.js';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

function renderTrade(game) {
  cleanup();
  return render(<TradePanel onClose={() => {}} />, {
    wrapper: createWrapper(game),
  }).container;
}

const texts = (container, selector) =>
  Array.from(container.querySelectorAll(selector), (el) => el.textContent);

/**
 * Feature: react-migration, Property 23: Panels rendered as React components
 *
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7
 */
describe('Property 23: Panels rendered as React components', () => {
  it('lists every good at the price of the system and the day', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(0, 1, 4, 7),
        fc.integer({ min: 0, max: 400 }),
        (systemId, day) => {
          const game = createRealGame();
          game.updateTime(day);
          // Prices are fixed on arrival
          game.updateLocation(systemId);
          const prices = game.getCurrentSystemPrices();
          const container = renderTrade(game);

          const names = texts(container, '#market-goods .good-name');
          const shown = texts(container, '#market-goods .good-price');
          expect(names).toHaveLength(COMMODITY_TYPES.length);
          COMMODITY_TYPES.forEach((good, i) => {
            expect(names[i]).toContain(goodName(good));
            expect(shown[i]).toContain(prices[good].toLocaleString('en'));
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('lists the cargo aboard, and follows it when it changes', () => {
    const arbCargo = fc.array(
      fc.record({
        good: fc.constantFrom(...COMMODITY_TYPES),
        qty: fc.integer({ min: 1, max: 50 }),
        buyPrice: fc.integer({ min: 1, max: 500 }),
        buySystem: fc.constantFrom(0, 1, 4),
        buyDate: fc.constant(0),
      }),
      { maxLength: 5 }
    );
    fc.assert(
      fc.property(arbCargo, arbCargo, (before, after) => {
        const game = createRealGame();
        game.updateCargo(before);
        const container = renderTrade(game);

        const expectShown = (cargo) => {
          const names = texts(container, '.cargo-stack .stack-name');
          const details = texts(container, '.cargo-stack .stack-details');
          expect(names).toHaveLength(cargo.length);
          cargo.forEach(({ good, qty }, i) => {
            expect(names[i]).toContain(goodName(good));
            expect(details[i]).toMatch(new RegExp(`\\b${qty}\\b`));
          });
          expect(container.querySelector('.cargo-empty') !== null).toBe(
            cargo.length === 0
          );
        };
        expectShown(before);
        act(() => game.updateCargo(after));
        expectShown(after);
      }),
      { numRuns: 100 }
    );
  });
});
