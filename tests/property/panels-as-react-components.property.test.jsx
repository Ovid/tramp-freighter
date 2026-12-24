import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, waitFor } from '@testing-library/react';
import * as fc from 'fast-check';
import { TradePanel } from '../../src/features/trade/TradePanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 23: Panels rendered as React components
 *
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7
 */
describe('Property 23: Panels rendered as React components', () => {
  // Suppress React act() warnings for property tests
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('TradePanel should render as a React component', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<TradePanel onClose={() => {}} />, {
          wrapper,
        });

        expect(container.querySelector('#trade-panel')).toBeTruthy();

        const tradePanel = container.querySelector('#trade-panel');
        expect(tradePanel.querySelector('h2')).toBeTruthy();
        expect(tradePanel.querySelector('.trade-content')).toBeTruthy();
        expect(tradePanel.querySelector('#market-goods')).toBeTruthy();
        expect(tradePanel.querySelector('#cargo-stacks')).toBeTruthy();
      }),
      { numRuns: 100 }
    );
  });

  it('TradePanel should use declarative rendering for market goods', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<TradePanel onClose={() => {}} />, {
          wrapper,
        });

        const marketGoods = container.querySelector('#market-goods');
        expect(marketGoods).toBeTruthy();

        const goodItems = marketGoods.querySelectorAll('.good-item');
        expect(goodItems.length).toBeGreaterThan(0);

        goodItems.forEach((item) => {
          expect(item.querySelector('.good-info')).toBeTruthy();
          expect(item.querySelector('.good-name')).toBeTruthy();
          expect(item.querySelector('.good-price')).toBeTruthy();
          expect(item.querySelector('.good-actions')).toBeTruthy();
        });
      }),
      { numRuns: 100 }
    );
  });

  it('TradePanel should use declarative rendering for cargo stacks', () => {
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
          {
            good: 'grain',
            qty: 5,
            buyPrice: 50,
            buySystem: 0,
            buyDate: 0,
          },
        ];

        const wrapper = createWrapper(game);

        const { container } = render(<TradePanel onClose={() => {}} />, {
          wrapper,
        });

        const cargoStacks = container.querySelector('#cargo-stacks');
        expect(cargoStacks).toBeTruthy();

        const stackItems = cargoStacks.querySelectorAll('.cargo-stack');
        expect(stackItems.length).toBe(2);

        stackItems.forEach((item) => {
          expect(item.querySelector('.stack-info')).toBeTruthy();
          expect(item.querySelector('.stack-name')).toBeTruthy();
          expect(item.querySelector('.stack-details')).toBeTruthy();
          expect(item.querySelector('.stack-profit')).toBeTruthy();
          expect(item.querySelector('.stack-actions')).toBeTruthy();
        });
      }),
      { numRuns: 100 }
    );
  });

  it('TradePanel should re-render when game state changes', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constant(null), async () => {
        cleanup();

        const game = createRealGame();

        game.state.player.currentSystem = 0; // Sol
        game.state.player.credits = 10000;
        game.state.ship.cargo = [];

        const wrapper = createWrapper(game);

        const { container } = render(<TradePanel onClose={() => {}} />, {
          wrapper,
        });

        let cargoStacks = container.querySelector('#cargo-stacks');
        expect(cargoStacks.textContent).toContain('No cargo');

        game.state.ship.cargo = [
          {
            good: 'electronics',
            qty: 10,
            buyPrice: 100,
            buySystem: 0,
            buyDate: 0,
          },
        ];
        game.emit('cargoChanged', game.state.ship.cargo);

        await waitFor(() => {
          cargoStacks = container.querySelector('#cargo-stacks');
          expect(cargoStacks.textContent).not.toContain('No cargo');
          expect(cargoStacks.textContent).toContain('Electronics');
        });
      }),
      { numRuns: 100 }
    );
  });
});
