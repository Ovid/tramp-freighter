import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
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
  // XXX: nothing here logs an error, so this mock can only hide a new one
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it('should display validation messages based on local state', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        // A full tank leaves nothing to refuel
        game.state.player.credits = 10000;
        game.state.ship.fuel = 100;
        game.state.player.currentSystem = 0; // Sol

        const wrapper = createWrapper(game);

        const { container } = render(<RefuelPanel onClose={() => {}} />, {
          wrapper,
        });

        const slider = container.querySelector('#refuel-amount');
        expect(Number(slider.max)).toBe(0);
        expect(Number(slider.value)).toBe(0);

        const validationMessage = container.querySelector(
          '.validation-message.info'
        );
        expect(validationMessage).toBeTruthy();
        expect(validationMessage.textContent).toContain('Enter an amount');

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should not update game state when validation fails', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10000;
        game.state.ship.fuel = 100;
        game.state.player.currentSystem = 0; // Sol

        const initialFuel = game.state.ship.fuel;
        const initialCredits = game.state.player.credits;

        const wrapper = createWrapper(game);

        render(<RefuelPanel onClose={() => {}} />, {
          wrapper,
        });

        const confirmButton = screen.getByText('Confirm Refuel');
        expect(confirmButton.disabled).toBe(true);

        fireEvent.click(confirmButton);

        expect(game.state.ship.fuel).toBe(initialFuel);
        expect(game.state.player.credits).toBe(initialCredits);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
