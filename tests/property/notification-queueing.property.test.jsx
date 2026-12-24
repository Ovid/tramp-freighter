import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import * as fc from 'fast-check';
import { useNotification } from '../../src/hooks/useNotification';

/**
 * Feature: react-migration, Property 46: Notification queueing
 * Validates: Requirements 44.4
 */
describe('Property 46: Notification queueing', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should queue multiple notifications and display them sequentially', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            message: fc.string({ minLength: 1, maxLength: 50 }),
            duration: fc.integer({ min: 100, max: 1000 }),
            type: fc.constantFrom('error', 'success', 'info'),
          }),
          { minLength: 2, maxLength: 5 }
        ),
        (notificationData) => {
          const { result } = renderHook(() => useNotification());

          act(() => {
            notificationData.forEach((data) => {
              result.current.showNotification(
                data.message,
                data.duration,
                data.type
              );
            });
          });

          expect(result.current.notifications.length).toBeLessThanOrEqual(1);

          const totalTime = notificationData.reduce(
            (sum, d) => sum + d.duration + 350,
            0
          );

          for (let time = 0; time < totalTime; time += 50) {
            act(() => {
              vi.advanceTimersByTime(50);
            });

            const nonFadingNotifications = result.current.notifications.filter(
              (n) => !n.fadeOut
            );
            expect(nonFadingNotifications.length).toBeLessThanOrEqual(1);
          }

          expect(result.current.notifications.length).toBe(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should never display more than one notification at a time', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            message: fc.string({ minLength: 1, maxLength: 50 }),
            duration: fc.integer({ min: 100, max: 500 }),
          }),
          { minLength: 3, maxLength: 10 }
        ),
        (notificationData) => {
          const { result } = renderHook(() => useNotification());

          act(() => {
            notificationData.forEach((data) => {
              result.current.showError(data.message, data.duration);
            });
          });

          for (let i = 0; i < notificationData.length; i++) {
            const visibleCount = result.current.notifications.filter(
              (n) => !n.fadeOut
            ).length;
            expect(visibleCount).toBeLessThanOrEqual(1);

            act(() => {
              vi.advanceTimersByTime(50);
            });
          }

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve notification order in the queue', () => {
    fc.assert(
      fc.property(
        fc
          .array(fc.integer({ min: 0, max: 1000 }), {
            minLength: 3,
            maxLength: 5,
          })
          .map((nums) => nums.map((n) => `Message ${n}`)),
        (messages) => {
          const { result } = renderHook(() => useNotification());
          const displayedMessages = [];
          const seenIds = new Set();

          act(() => {
            messages.forEach((message) => {
              result.current.showInfo(message, 200);
            });
          });

          const totalTime = messages.length * 600; // 200ms duration + 300ms fade + buffer
          for (let time = 0; time < totalTime; time += 50) {
            act(() => {
              vi.advanceTimersByTime(50);
            });

            const nonFadingNotifications = result.current.notifications.filter(
              (n) => !n.fadeOut && !seenIds.has(n.id)
            );

            if (nonFadingNotifications.length > 0) {
              const notification = nonFadingNotifications[0];
              displayedMessages.push(notification.message);
              seenIds.add(notification.id);
            }
          }

          expect(displayedMessages).toEqual(messages);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});

/**
 * Feature: react-migration, Property 47: Notification expiration
 * Validates: Requirements 44.5
 */
describe('Property 47: Notification expiration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should mark notifications as fading out after their duration', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.integer({ min: 100, max: 2000 }),
        (message, duration) => {
          const { result } = renderHook(() => useNotification());

          act(() => {
            result.current.showError(message, duration);
          });

          expect(result.current.notifications.length).toBe(1);
          expect(result.current.notifications[0].fadeOut).toBe(false);

          act(() => {
            vi.advanceTimersByTime(duration - 50);
          });

          expect(result.current.notifications.length).toBe(1);
          expect(result.current.notifications[0].fadeOut).toBe(false);

          act(() => {
            vi.advanceTimersByTime(100);
          });

          expect(result.current.notifications.length).toBe(1);
          expect(result.current.notifications[0].fadeOut).toBe(true);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should remove notifications after fade duration completes', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.integer({ min: 100, max: 2000 }),
        (message, duration) => {
          const { result } = renderHook(() => useNotification());

          act(() => {
            result.current.showSuccess(message, duration);
          });

          expect(result.current.notifications.length).toBe(1);

          act(() => {
            vi.advanceTimersByTime(duration + 350); // duration + fade duration + buffer
          });

          expect(result.current.notifications.length).toBe(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should use correct fade duration from config', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.integer({ min: 100, max: 1000 }),
        (message, duration) => {
          const { result } = renderHook(() => useNotification());

          act(() => {
            result.current.showInfo(message, duration);
          });

          act(() => {
            vi.advanceTimersByTime(duration + 10);
          });

          expect(result.current.notifications[0].fadeOut).toBe(true);

          act(() => {
            vi.advanceTimersByTime(250); // Less than the fade duration
          });

          expect(result.current.notifications.length).toBe(1);

          act(() => {
            vi.advanceTimersByTime(100);
          });

          expect(result.current.notifications.length).toBe(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should clear all notifications immediately when clearNotifications is called', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 30 }), {
          minLength: 2,
          maxLength: 5,
        }),
        (messages) => {
          const { result } = renderHook(() => useNotification());

          act(() => {
            messages.forEach((message) => {
              result.current.showError(message, 1000);
            });
          });

          expect(result.current.notifications.length).toBeGreaterThan(0);

          act(() => {
            result.current.clearNotifications();
          });

          expect(result.current.notifications.length).toBe(0);

          act(() => {
            vi.advanceTimersByTime(5000);
          });

          expect(result.current.notifications.length).toBe(0);

          return true;
        }
      ),
      { numRuns: 100 }
    );
  });
});
