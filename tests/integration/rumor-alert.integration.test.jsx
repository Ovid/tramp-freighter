import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render as rtlRender, screen } from '@testing-library/react';
import { NOTIFICATION_CONFIG } from '@components/ui-config.js';
import { RumorAlert } from '../../src/features/hud/RumorAlert.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

let game;
const render = (ui) => rtlRender(ui, { wrapper: createWrapper(game) });

describe('RumorAlert', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.ship.cargo = [
      {
        good: 'unmarked_crates',
        qty: 5,
        buyPrice: 0,
        missionId: 'mission_1',
      },
    ];
  });

  it('should display rumor alert when arriving with illegal cargo', () => {
    render(<RumorAlert />);
    // Simulate a jump to a new system
    act(() => game.updateLocation(4));
    expect(screen.getByText(/illicit cargo/i)).toBeInTheDocument();
  });

  it('should not display rumor alert when no illegal cargo', () => {
    game.state.ship.cargo = [{ good: 'parts', qty: 5, buyPrice: 10 }];
    render(<RumorAlert />);
    act(() => game.updateLocation(4));
    expect(screen.queryByText(/illicit cargo/i)).not.toBeInTheDocument();
  });

  it('should not display rumor alert on initial mount without a jump', () => {
    game.state.player.currentSystem = 4;
    render(<RumorAlert />);
    expect(screen.queryByText(/illicit cargo/i)).not.toBeInTheDocument();
  });

  describe('hiding', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    const arrive = (systemId) => act(() => game.updateLocation(systemId));

    it('hides after the alert duration', () => {
      render(<RumorAlert />);
      arrive(4);
      act(() =>
        vi.advanceTimersByTime(NOTIFICATION_CONFIG.RUMOR_ALERT_DURATION)
      );
      expect(screen.queryByText(/illicit cargo/i)).not.toBeInTheDocument();
    });

    it('still hides when the cargo changes while it is showing', () => {
      render(<RumorAlert />);
      arrive(4);
      act(() =>
        game.updateCargo([
          ...game.state.ship.cargo,
          { good: 'parts', qty: 1, buyPrice: 10 },
        ])
      );
      act(() =>
        vi.advanceTimersByTime(NOTIFICATION_CONFIG.RUMOR_ALERT_DURATION)
      );
      expect(screen.queryByText(/illicit cargo/i)).not.toBeInTheDocument();
    });
  });
});
