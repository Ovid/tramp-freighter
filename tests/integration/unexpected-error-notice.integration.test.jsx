import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { GameProvider } from '../../src/context/GameContext';
import { NotificationProvider } from '../../src/context/NotificationContext';
import App from '../../src/App';
import { EVENT_NAMES } from '../../src/game/event-names.js';
import { NOTIFICATION_CONFIG } from '../../src/components/ui-config.js';
import { createRealGame } from '../test-utils.js';

describe('Notice for an error that escaped every handler', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows the message as an error notification', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const game = createRealGame();
    render(
      <GameProvider game={game}>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </GameProvider>
    );

    act(() =>
      game.emit(EVENT_NAMES.UNEXPECTED_ERROR, { message: 'It broke.' })
    );

    const notice = screen.getByText(/It broke\./);
    expect(notice.closest('.notification')).toHaveClass('notification-error');
  });

  // Each toast change re-renders App; one error must still mean one notice
  it('shows the notice once, then it goes away', () => {
    vi.useFakeTimers();
    try {
      vi.spyOn(console, 'log').mockImplementation(() => {});
      const game = createRealGame();
      render(
        <GameProvider game={game}>
          <NotificationProvider>
            <App />
          </NotificationProvider>
        </GameProvider>
      );

      act(() =>
        game.emit(EVENT_NAMES.UNEXPECTED_ERROR, { message: 'It broke.' })
      );
      act(() =>
        vi.advanceTimersByTime(
          NOTIFICATION_CONFIG.DEFAULT_ERROR_DURATION +
            NOTIFICATION_CONFIG.FADE_DURATION
        )
      );

      expect(screen.queryByText(/It broke\./)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
