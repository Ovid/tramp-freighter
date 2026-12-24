import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { RefuelPanel } from '../../src/features/refuel/RefuelPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The game lets a ship with the Extended Tank fill past the base capacity, so
// the slider has to as well
describe('RefuelPanel slider max with the Extended Tank', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('offers the extra capacity above 100 fuel', () => {
    const game = createRealGame();
    game.state.player.credits = 100000;
    expect(game.purchaseUpgrade('extended_tank').success).toBe(true);
    game.state.player.currentSystem = 0;
    game.state.ship.fuel = 100;
    const capacity = game.getFuelCapacity();
    expect(capacity).toBeGreaterThan(100);

    render(<RefuelPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    const maxButton = screen.getByRole('button', { name: /Max/ });
    expect(Number(maxButton.textContent.match(/(\d+)/)[1])).toBe(
      capacity - 100
    );
  });

  it('labels fuel in units of capacity', () => {
    const game = createRealGame();
    game.state.player.credits = 100000;
    expect(game.purchaseUpgrade('extended_tank').success).toBe(true);
    game.state.player.currentSystem = 0;
    game.state.ship.fuel = 120;

    render(<RefuelPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    });

    expect(screen.getByText('120 / 150')).toBeInTheDocument();
    expect(screen.getByText('Price per fuel:')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Max (30 fuel)' })
    ).toBeInTheDocument();
  });
});
