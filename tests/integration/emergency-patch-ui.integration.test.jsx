import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { RepairPanel } from '../../src/features/repair/RepairPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('Emergency Patch UI', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  // No credits, so no standard repair is affordable
  function renderBrokeWithCriticalHull() {
    const game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.player.credits = 0;
    Object.assign(game.state.ship, { hull: 10, engine: 80, lifeSupport: 90 });
    render(<RepairPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });
    return game;
  }

  it('should show emergency patch option when hull is critical and player is broke', () => {
    renderBrokeWithCriticalHull();
    expect(
      screen.getByRole('button', { name: /Emergency Patch Hull/ })
    ).toBeInTheDocument();
  });

  it('should patch the hull when emergency patch button is clicked', () => {
    const game = renderBrokeWithCriticalHull();
    const patch = vi.spyOn(game, 'applyEmergencyPatch');

    fireEvent.click(
      screen.getByRole('button', { name: /Emergency Patch Hull/ })
    );

    expect(patch).toHaveBeenCalledWith('hull', 0);
    expect(game.state.ship.hull).toBe(21);
  });
});
