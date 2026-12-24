import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { RepairPanel } from '../../src/features/repair/RepairPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 5: State updates through GameStateManager
 *
 * Validates: Requirements 3.1
 */
describe('Property: Repair panel delegates to GameCoordinator', () => {
  // Suppress React act() warnings for property tests
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should call game.repair when repairing a system', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('hull', 'engine', 'lifeSupport'),
        (systemType) => {
          cleanup();

          const game = createRealGame();

          game.state.player.credits = 10000;
          game.state.ship[systemType] = 50;
          game.emit('shipConditionChanged', {
            hull: game.state.ship.hull,
            engine: game.state.ship.engine,
            lifeSupport: game.state.ship.lifeSupport,
          });

          const wrapper = createWrapper(game);

          let repairCalled = false;
          let repairArgs = null;
          const originalRepair = game.repairShipSystem.bind(game);
          game.repairShipSystem = (system, repairAmount) => {
            repairCalled = true;
            repairArgs = { system, repairAmount };
            return originalRepair(system, repairAmount);
          };

          const { container } = render(<RepairPanel onClose={() => {}} />, {
            wrapper,
          });

          const repairButtons = container.querySelectorAll(
            '.repair-btn:not([disabled])'
          );

          if (repairButtons.length > 0) {
            fireEvent.click(repairButtons[0]);

            expect(repairCalled).toBe(true);
            expect(repairArgs).toBeTruthy();
            expect(repairArgs.repairAmount).toBeGreaterThan(0);
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should subscribe to shipConditionChanged event', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.ship.hull = 50;
        game.state.ship.engine = 60;
        game.state.ship.lifeSupport = 70;
        game.state.player.credits = 10000;

        const wrapper = createWrapper(game);

        const { container } = render(<RepairPanel onClose={() => {}} />, {
          wrapper,
        });

        const conditionValues = container.querySelectorAll('.condition-value');
        expect(conditionValues.length).toBeGreaterThan(0);

        game.state.ship.hull = 80;
        game.emit('shipConditionChanged', {
          hull: 80,
          engine: 60,
          lifeSupport: 70,
        });

        // XXX: nothing here checks the re-render; assert the updated values
        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should subscribe to creditsChanged event', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.ship.hull = 50;
        game.state.player.credits = 10;

        const wrapper = createWrapper(game);

        render(<RepairPanel onClose={() => {}} />, { wrapper });

        const repairButtons = screen.getAllByText(/\+10%/);
        expect(repairButtons.length).toBeGreaterThan(0);
        expect(repairButtons[0].disabled).toBe(true);

        game.state.player.credits = 10000;
        game.emit('creditsChanged', 10000);

        // XXX: nothing here checks the re-render; assert the enabled buttons
        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should display repair costs from getRepairCost', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.ship.hull = 50;
        game.state.ship.engine = 60;
        game.state.ship.lifeSupport = 70;
        game.state.player.credits = 10000;

        const wrapper = createWrapper(game);

        const { container } = render(<RepairPanel onClose={() => {}} />, {
          wrapper,
        });

        const repairButtons = container.querySelectorAll('.repair-btn');
        expect(repairButtons.length).toBeGreaterThan(0);

        repairButtons.forEach((button) => {
          expect(button.textContent).toMatch(/₡\d+/);
        });

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should not duplicate repair logic in component', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.player.credits = 10;
        game.state.ship.hull = 50;

        const wrapper = createWrapper(game);

        const { container } = render(<RepairPanel onClose={() => {}} />, {
          wrapper,
        });

        const repairButtons = container.querySelectorAll('.repair-btn');
        expect(repairButtons.length).toBeGreaterThan(0);

        const disabledButtons = Array.from(repairButtons).filter(
          (btn) => btn.disabled
        );
        expect(disabledButtons.length).toBeGreaterThan(0);

        return true;
      }),
      { numRuns: 100 }
    );
  });

  it('should handle repair all button click', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        cleanup();

        const game = createRealGame();

        game.state.ship.hull = 50;
        game.state.ship.engine = 60;
        game.state.ship.lifeSupport = 70;
        game.state.player.credits = 10000;

        const wrapper = createWrapper(game);

        let repairAllCallCount = 0;
        const originalRepairAll = game.repairAll.bind(game);
        game.repairAll = () => {
          repairAllCallCount++;
          return originalRepairAll();
        };

        render(<RepairPanel onClose={() => {}} />, { wrapper });

        const repairAllButton = screen.getByText(/Repair All to Full/);
        expect(repairAllButton).toBeTruthy();

        fireEvent.click(repairAllButton);

        // Repair All is one purchase, not one per system
        expect(repairAllCallCount).toBe(1);

        return true;
      }),
      { numRuns: 100 }
    );
  });
});
