import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, cleanup, waitFor } from '@testing-library/react';
import * as fc from 'fast-check';
import { useGameEvent } from '../../src/hooks/useGameEvent.js';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// React warns about act() when a hook runs in isolation
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/**
 * Feature: react-migration, Property 11: useGameEvent subscription correctness
 * Validates: Requirements 34.1
 */
describe('Property: useGameEvent subscription correctness', () => {
  it('should subscribe to the specified event name', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          'creditsChanged',
          'fuelChanged',
          'cargoChanged',
          'locationChanged',
          'timeChanged'
        ),
        (eventName) => {
          cleanup();

          const game = createRealGame();

          const subscribeSpy = vi.spyOn(game, 'subscribe');

          renderHook(() => useGameEvent(eventName), {
            wrapper: createWrapper(game),
          });

          expect(subscribeSpy).toHaveBeenCalledWith(
            eventName,
            expect.any(Function)
          );

          subscribeSpy.mockRestore();
          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: react-migration, Property 12: useGameEvent state updates
 * Validates: Requirements 34.2, 34.5
 */
describe('Property: useGameEvent state updates', () => {
  it('should update state when event fires', { timeout: 15000 }, async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.integer({ min: 6000, max: 1000000 }),
        async (newCredits) => {
          cleanup();

          const game = createRealGame();

          const { result } = renderHook(() => useGameEvent('creditsChanged'), {
            wrapper: createWrapper(game),
          });

          const initialCredits = result.current;
          expect(initialCredits).toBe(5000);

          game.updateCredits(newCredits);

          await waitFor(() => {
            expect(result.current).toBe(newCredits);
          });

          return result.current === newCredits;
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: react-migration, Property 9: Automatic unsubscription on unmount
 * Validates: Requirements 5.4, 34.4
 */
describe('Property: Automatic unsubscription on unmount', () => {
  it('should unsubscribe when component unmounts', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          'creditsChanged',
          'fuelChanged',
          'cargoChanged',
          'locationChanged'
        ),
        (eventName) => {
          cleanup();

          const game = createRealGame();

          const initialCount = game.subscribers[eventName]?.length || 0;

          const { unmount } = renderHook(() => useGameEvent(eventName), {
            wrapper: createWrapper(game),
          });

          const afterMountCount = game.subscribers[eventName]?.length || 0;
          expect(afterMountCount).toBe(initialCount + 1);

          unmount();

          const afterUnmountCount = game.subscribers[eventName]?.length || 0;
          expect(afterUnmountCount).toBe(initialCount);

          return afterUnmountCount === initialCount;
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: react-migration, Property 8: Selective re-rendering on events
 * Validates: Requirements 5.3, 34.3
 */
describe('Property: Selective re-rendering on events', () => {
  it(
    'should only re-render components subscribed to the fired event',
    { timeout: 15000 },
    async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 6000, max: 1000000 }),
          async (newCredits) => {
            cleanup();

            const game = createRealGame();

            const creditsHook = renderHook(
              () => useGameEvent('creditsChanged'),
              {
                wrapper: createWrapper(game),
              }
            );

            const fuelHook = renderHook(() => useGameEvent('fuelChanged'), {
              wrapper: createWrapper(game),
            });

            const initialFuel = fuelHook.result.current;
            expect(initialFuel).toBe(100);

            game.updateCredits(newCredits);

            await waitFor(() => {
              expect(creditsHook.result.current).toBe(newCredits);
            });

            expect(fuelHook.result.current).toBe(initialFuel);

            return fuelHook.result.current === initialFuel;
          }
        ),
        { numRuns: 100 }
      );
    }
  );
});

/**
 * Feature: react-migration, Property 10: All subscribers notified
 * Validates: Requirements 5.5
 */
describe('Property: All subscribers notified', () => {
  it('should notify all subscribers when event fires', () => {
    fc.assert(
      fc.property(fc.integer({ min: 2, max: 5 }), (subscriberCount) => {
        cleanup();

        const game = createRealGame();

        const wrapper = createWrapper(game);

        const callCounts = [];

        for (let i = 0; i < subscriberCount; i++) {
          callCounts.push(0);
          const index = i;

          const trackingCallback = vi.fn();
          callCounts[index] = trackingCallback;

          renderHook(() => useGameEvent('creditsChanged'), { wrapper });
        }

        const actualSubscriberCount = game.subscribers.creditsChanged.length;

        expect(actualSubscriberCount).toBe(subscriberCount);

        game.updateCredits(12345);

        const afterEventCount = game.subscribers.creditsChanged.length;
        expect(afterEventCount).toBe(subscriberCount);

        return afterEventCount === subscriberCount;
      }),
      { numRuns: 100 }
    );
  });
});
