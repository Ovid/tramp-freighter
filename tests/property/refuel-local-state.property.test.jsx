import { describe, it, expect } from 'vitest';
import {
  act,
  render,
  screen,
  fireEvent,
  cleanup,
} from '@testing-library/react';
import * as fc from 'fast-check';
import { RefuelPanel } from '../../src/features/refuel/RefuelPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 25: Refuel panel manages local state
 *
 * Validates: Requirements 27.1, 27.2
 */
describe('Property 25: Refuel panel manages local state', () => {
  it('should maintain slider value in local state without affecting game state', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 10, max: 50 }), // fits the tank's free half
        (sliderValue) => {
          cleanup();

          const game = createRealGame();

          game.state.player.credits = 10000;
          game.state.ship.fuel = 50;
          game.state.player.currentSystem = 0; // Sol

          const initialFuel = game.state.ship.fuel;
          const initialCredits = game.state.player.credits;

          const wrapper = createWrapper(game);

          const { container } = render(<RefuelPanel onClose={() => {}} />, {
            wrapper,
          });

          const slider = container.querySelector('#refuel-amount');
          expect(slider).toBeTruthy();

          fireEvent.change(slider, { target: { value: sliderValue } });

          expect(Number(slider.value)).toBe(sliderValue);

          expect(game.state.ship.fuel).toBe(initialFuel);
          expect(game.state.player.credits).toBe(initialCredits);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should update game state only when confirm button is clicked', () => {
    fc.assert(
      fc.property(fc.integer({ min: 5, max: 20 }), (refuelAmount) => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;
        game.state.ship.fuel = 50;
        game.state.player.currentSystem = 0; // Sol

        const initialFuel = game.state.ship.fuel;
        const fuelPrice = game.getFuelPrice(0);
        const expectedCost = refuelAmount * fuelPrice;

        const wrapper = createWrapper(game);

        const { container } = render(<RefuelPanel onClose={() => {}} />, {
          wrapper,
        });

        const slider = container.querySelector('#refuel-amount');
        fireEvent.change(slider, { target: { value: refuelAmount } });

        expect(game.state.ship.fuel).toBe(initialFuel);

        const confirmButton = screen.getByText('Confirm Refuel');
        fireEvent.click(confirmButton);

        expect(game.state.ship.fuel).toBeCloseTo(initialFuel + refuelAmount, 1);
        expect(game.state.player.credits).toBeLessThan(10000);
        expect(game.state.player.credits).toBeCloseTo(10000 - expectedCost, 1);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should reset local state after successful refuel', () => {
    fc.assert(
      fc.property(fc.integer({ min: 5, max: 20 }), (refuelAmount) => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;
        game.state.ship.fuel = 50;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<RefuelPanel onClose={() => {}} />, {
          wrapper,
        });

        const slider = container.querySelector('#refuel-amount');
        fireEvent.change(slider, { target: { value: refuelAmount } });

        expect(Number(slider.value)).toBe(refuelAmount);

        const confirmButton = screen.getByText('Confirm Refuel');
        fireEvent.click(confirmButton);

        expect(Number(slider.value)).toBe(0);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should display real-time cost calculation based on local state', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 30 }), (sliderValue) => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;
        game.state.ship.fuel = 50;
        game.state.player.currentSystem = 0; // Sol

        const fuelPrice = game.getFuelPrice(0);
        const expectedCost = sliderValue * fuelPrice;

        const wrapper = createWrapper(game);

        const { container } = render(<RefuelPanel onClose={() => {}} />, {
          wrapper,
        });

        const slider = container.querySelector('#refuel-amount');
        fireEvent.change(slider, { target: { value: sliderValue } });

        const costDisplay = container.querySelector('.cost-value');
        expect(costDisplay).toBeTruthy();
        expect(costDisplay.textContent).toContain(expectedCost.toString());

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('sells any amount up to what fits and what the player can pay for', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 3000 }),
        fc.nat(),
        fc.boolean(),
        (fuel, credits, pick, max) => {
          cleanup();
          const game = createRealGame();
          game.updateCredits(credits);
          game.setFuel(fuel);
          const price = game.getFuelPrice(0);
          const most = Math.min(100 - fuel, Math.floor(credits / price));
          const amount = max ? most : pick % (most + 1);
          const { container } = render(<RefuelPanel onClose={() => {}} />, {
            wrapper: createWrapper(game),
          });
          expect(container).toHaveTextContent(`${fuel} / 100`);

          const slider = container.querySelector('#refuel-amount');
          expect(Number(slider.max)).toBe(most);
          if (max) fireEvent.click(screen.getByText(`Max (${most} fuel)`));
          else fireEvent.change(slider, { target: { value: amount } });

          expect(
            container.querySelector('.validation-message')?.textContent
          ).toBe(amount === 0 ? 'Enter an amount to refuel' : undefined);
          const confirmButton = screen.getByText('Confirm Refuel');
          expect(confirmButton.disabled).toBe(amount === 0);
          fireEvent.click(confirmButton);

          expect(game.state.ship.fuel).toBe(fuel + amount);
          expect(game.state.player.credits).toBe(credits - amount * price);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('refuses the chosen amount once the player can no longer pay', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),
        fc.nat(),
        (amount, pick) => {
          cleanup();
          const game = createRealGame();
          game.updateCredits(100000);
          game.setFuel(0);
          const { container } = render(<RefuelPanel onClose={() => {}} />, {
            wrapper: createWrapper(game),
          });
          fireEvent.change(container.querySelector('#refuel-amount'), {
            target: { value: amount },
          });

          const cost = amount * game.getFuelPrice(0);
          act(() => game.updateCredits(pick % cost));

          expect(
            container.querySelector('.validation-message.error')
          ).toHaveTextContent('Insufficient credits');
          expect(screen.getByText('Confirm Refuel')).toBeDisabled();
        }
      ),
      { numRuns: 100 }
    );
  });
});
