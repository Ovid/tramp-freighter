import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { createRealGame } from '../test-utils.js';

/**
 * Feature: react-migration, Property 14: Actions trigger events
 * Validates: Requirements 16.4
 *
 * For any game action completing, the appropriate GameCoordinator events
 * should be fired.
 */
describe('Property: Actions trigger events', () => {
  /**
   * Refuels `amount` from half a tank with credits to spare, and reports
   * whether `eventName` fired. Null when the refuel was refused.
   */
  function refuelFires(eventName, amount) {
    const game = createRealGame();
    game.updateCredits(10000);
    game.updateFuel(50);
    let fired = false;
    game.subscribe(eventName, () => {
      fired = true;
    });
    return game.refuel(amount).success ? fired : null;
  }

  it('should trigger creditsChanged event when refueling', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), (amount) => {
        const fired = refuelFires('creditsChanged', amount);
        if (fired !== null) expect(fired).toBe(true);
        return fired !== false;
      }),
      { numRuns: 100 }
    );
  });

  it('should trigger fuelChanged event when refueling', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), (amount) => {
        const fired = refuelFires('fuelChanged', amount);
        if (fired !== null) expect(fired).toBe(true);
        return fired !== false;
      }),
      { numRuns: 100 }
    );
  });
});
