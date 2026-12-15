import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { NOTIFICATION_CONFIG } from '@components/ui-config.js';
import { RumorAlert } from '../../src/features/hud/RumorAlert.jsx';

let mockGameEventValues = {};

vi.mock('../../src/hooks/useGameEvent', () => {
  const hooks = {
    useGameEvent: (eventName) => mockGameEventValues[eventName] ?? null,
  };
  return { ...hooks, useInGameEvent: hooks.useGameEvent };
});

describe('RumorAlert', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGameEventValues = {
      locationChanged: 0,
      cargoChanged: [
        {
          good: 'unmarked_crates',
          qty: 5,
          buyPrice: 0,
          missionId: 'mission_1',
        },
      ],
    };
  });

  it('should display rumor alert when arriving with illegal cargo', () => {
    const { rerender } = render(<RumorAlert />);
    // Simulate a jump to a new system
    mockGameEventValues.locationChanged = 4;
    rerender(<RumorAlert />);
    expect(screen.getByText(/illicit cargo/i)).toBeInTheDocument();
  });

  it('should not display rumor alert when no illegal cargo', () => {
    mockGameEventValues.cargoChanged = [
      { good: 'parts', qty: 5, buyPrice: 10 },
    ];
    const { rerender } = render(<RumorAlert />);
    mockGameEventValues.locationChanged = 4;
    rerender(<RumorAlert />);
    expect(screen.queryByText(/illicit cargo/i)).not.toBeInTheDocument();
  });

  it('should not display rumor alert on initial mount without a jump', () => {
    mockGameEventValues.locationChanged = 4;
    render(<RumorAlert />);
    expect(screen.queryByText(/illicit cargo/i)).not.toBeInTheDocument();
  });

  describe('hiding', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    const arrive = (rerender, systemId) => {
      mockGameEventValues.locationChanged = systemId;
      rerender(<RumorAlert />);
    };

    it('hides after the alert duration', () => {
      const { rerender } = render(<RumorAlert />);
      arrive(rerender, 4);
      act(() =>
        vi.advanceTimersByTime(NOTIFICATION_CONFIG.RUMOR_ALERT_DURATION)
      );
      expect(screen.queryByText(/illicit cargo/i)).not.toBeInTheDocument();
    });

    it('still hides when the cargo changes while it is showing', () => {
      const { rerender } = render(<RumorAlert />);
      arrive(rerender, 4);
      mockGameEventValues.cargoChanged = [
        ...mockGameEventValues.cargoChanged,
        { good: 'parts', qty: 1, buyPrice: 10 },
      ];
      rerender(<RumorAlert />);
      act(() =>
        vi.advanceTimersByTime(NOTIFICATION_CONFIG.RUMOR_ALERT_DURATION)
      );
      expect(screen.queryByText(/illicit cargo/i)).not.toBeInTheDocument();
    });
  });
});
