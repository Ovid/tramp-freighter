import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { RefuelPanel } from '../../src/features/refuel/RefuelPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * Tests that RefuelPanel slider max accounts for NPC discounts.
 *
 * Bug: calculateMaxRefuel and validateRefuel were called with undiscounted
 * fuelPrice, making the slider cap more restrictive than the actual
 * discounted transaction allows.
 */
describe('RefuelPanel discount affects slider max', () => {
  let game;

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('slider max should be higher when NPC discount is available', () => {
    game = createRealGame();

    // Sol, price = 20 cr/%, fuel at 20% (80% capacity remaining)
    game.state.player.currentSystem = 0;
    game.state.ship.fuel = 20;
    game.state.player.credits = 800;

    // Without discount: max affordable = floor(800/20) = 40
    // With 20% discount: effective price = 16, max affordable = floor(800/16) = 50
    // Capacity = 80, so credits are the bottleneck either way.
    // Expected slider max without discount: 40
    // Expected slider max with discount: 50

    // Mock getServiceDiscount to simulate a 20% refuel discount NPC
    const originalGetServiceDiscount = game.npcManager.getServiceDiscount.bind(
      game.npcManager
    );
    vi.spyOn(game.npcManager, 'getServiceDiscount').mockImplementation(
      (npcId, serviceType) => {
        if (serviceType === 'refuel') {
          return { discount: 0.2, npcName: 'Test NPC' };
        }
        return originalGetServiceDiscount(npcId, serviceType);
      }
    );

    const wrapper = createWrapper(game);
    render(<RefuelPanel onClose={() => {}} />, { wrapper });

    // The Max button shows the slider max value
    const maxButton = screen.getByRole('button', { name: /Max/ });
    const maxMatch = maxButton.textContent.match(/(\d+)/);
    const sliderMax = Number(maxMatch[1]);

    // With discount, player should be able to refuel 50%, not just 40%
    expect(sliderMax).toBe(50);
  });

  it('slider max should use undiscounted price when no discount available', () => {
    game = createRealGame();

    // Sol, price = 20 cr/%, fuel at 20%, 800 credits
    game.state.player.currentSystem = 0;
    game.state.ship.fuel = 20;
    game.state.player.credits = 800;

    // No discount mock — default behavior (no refuel NPCs exist)
    // max affordable = floor(800/20) = 40

    const wrapper = createWrapper(game);
    render(<RefuelPanel onClose={() => {}} />, { wrapper });

    const maxButton = screen.getByRole('button', { name: /Max/ });
    const maxMatch = maxButton.textContent.match(/(\d+)/);
    const sliderMax = Number(maxMatch[1]);

    expect(sliderMax).toBe(40);
  });

  // The panel and the game used to round a discounted cost in different
  // orders, so the panel could show one price and charge another.
  it('charges exactly the discounted total the panel shows', () => {
    game = createRealGame();
    game.state.player.currentSystem = 0;
    game.state.ship.fuel = 20;
    game.state.player.credits = 1000;
    vi.spyOn(game.refuelManager, 'getFuelPrice').mockReturnValue(3);
    const originalGetServiceDiscount = game.npcManager.getServiceDiscount.bind(
      game.npcManager
    );
    vi.spyOn(game.npcManager, 'getServiceDiscount').mockImplementation(
      (npcId, serviceType) =>
        serviceType === 'refuel'
          ? { discount: 0.2, npcName: 'Test NPC' }
          : originalGetServiceDiscount(npcId, serviceType)
    );

    const wrapper = createWrapper(game);
    render(<RefuelPanel onClose={() => {}} />, { wrapper });
    fireEvent.change(screen.getByLabelText('Amount:'), {
      target: { value: '10' },
    });
    const shown = Number(
      document
        .querySelector('.cost-row .cost-value')
        .textContent.match(/\d+/)[0]
    );
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Refuel' }));

    expect(1000 - game.state.player.credits).toBe(shown);
  });
});
