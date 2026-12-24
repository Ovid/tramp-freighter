import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { AchievementToast } from '../../src/features/achievements/AchievementToast';
import { GameProvider } from '../../src/context/GameContext';
import {
  ACHIEVEMENT_TOAST_DURATION,
  NOTIFICATION_CONFIG,
} from '../../src/components/ui-config.js';

/**
 * The toast must unmount between achievements that unlock together, so its CSS
 * entrance animation replays for each.
 */
describe('AchievementToast queue', () => {
  let mockGSM;

  function createMockGameCoordinator() {
    const subscribers = {};
    return {
      subscribe(eventType, callback) {
        if (!subscribers[eventType]) subscribers[eventType] = [];
        subscribers[eventType].push(callback);
      },
      unsubscribe(eventType, callback) {
        if (!subscribers[eventType]) return;
        const idx = subscribers[eventType].indexOf(callback);
        if (idx > -1) subscribers[eventType].splice(idx, 1);
      },
      emit(eventType, data) {
        (subscribers[eventType] || []).forEach((cb) => cb(data));
      },
    };
  }

  beforeEach(() => {
    vi.useFakeTimers();
    mockGSM = createMockGameCoordinator();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function renderToast() {
    return render(
      <GameProvider game={mockGSM}>
        <AchievementToast />
      </GameProvider>
    );
  }

  // The toast names an achievement by its id
  const IDS = {
    'First Steps': 'exploration_1',
    Survivor: 'danger_1',
    Merchant: 'trading_2',
  };

  function emitAchievement(name) {
    mockGSM.emit('achievementUnlocked', {
      id: IDS[name],
      category: 'test',
      tier: 1,
    });
  }

  it('should display first toast when one achievement unlocks', () => {
    renderToast();

    act(() => {
      emitAchievement('First Steps');
    });

    expect(screen.getByText('First Steps')).toBeInTheDocument();
    expect(screen.getByText('Achievement Unlocked!')).toBeInTheDocument();
  });

  it('should unmount toast element between sequential displays', () => {
    renderToast();

    act(() => {
      emitAchievement('First Steps');
      emitAchievement('Survivor');
    });

    expect(screen.getByText('First Steps')).toBeInTheDocument();

    // The first timer fades the toast
    act(() => {
      vi.advanceTimersToNextTimer();
    });

    // The second removes it
    act(() => {
      vi.advanceTimersToNextTimer();
    });

    expect(screen.queryByText('Achievement Unlocked!')).not.toBeInTheDocument();
  });

  it('should display all queued toasts sequentially', () => {
    renderToast();

    act(() => {
      emitAchievement('First Steps');
      emitAchievement('Survivor');
      emitAchievement('Merchant');
    });

    expect(screen.getByText('First Steps')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(
        ACHIEVEMENT_TOAST_DURATION + NOTIFICATION_CONFIG.FADE_DURATION + 1
      );
    });

    expect(screen.getByText('Survivor')).toBeInTheDocument();
    expect(screen.queryByText('First Steps')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(
        ACHIEVEMENT_TOAST_DURATION + NOTIFICATION_CONFIG.FADE_DURATION + 1
      );
    });

    expect(screen.getByText('Merchant')).toBeInTheDocument();
    expect(screen.queryByText('Survivor')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(
        ACHIEVEMENT_TOAST_DURATION + NOTIFICATION_CONFIG.FADE_DURATION + 1
      );
    });

    expect(screen.queryByText('Achievement Unlocked!')).not.toBeInTheDocument();
  });

  it('shows the category badge, bordered by the tier just unlocked', () => {
    const { container } = renderToast();

    act(() => {
      mockGSM.emit('achievementUnlocked', {
        id: 'trading_3',
        category: 'trading',
        tier: 3,
      });
    });

    const badge = container.querySelector('img.badge');
    expect(badge.getAttribute('src')).toBe('/portraits/badge/trading.webp');
    expect([...badge.classList].sort()).toEqual([
      'badge',
      'badge-tier-3',
      'portrait-thumb',
    ]);
  });
});
