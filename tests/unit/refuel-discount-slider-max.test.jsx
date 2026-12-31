import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import { RefuelPanel } from '../../src/features/refuel/RefuelPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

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

    game.state.player.currentSystem = 0;
    game.state.ship.fuel = 20;
    game.state.player.credits = 800;

    // Credits limit the slider with and without the discount, not capacity

    // No NPC gives a refuel discount, so one is simulated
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

    const maxButton = screen.getByRole('button', { name: /Max/ });
    const maxMatch = maxButton.textContent.match(/(\d+)/);
    const sliderMax = Number(maxMatch[1]);

    expect(sliderMax).toBe(50);
  });

  it('slider max should use undiscounted price when no discount available', () => {
    game = createRealGame();

    game.state.player.currentSystem = 0;
    game.state.ship.fuel = 20;
    game.state.player.credits = 800;

    const wrapper = createWrapper(game);
    render(<RefuelPanel onClose={() => {}} />, { wrapper });

    const maxButton = screen.getByRole('button', { name: /Max/ });
    const maxMatch = maxButton.textContent.match(/(\d+)/);
    const sliderMax = Number(maxMatch[1]);

    expect(sliderMax).toBe(40);
  });

  // The panel and the game must round a discounted cost in the same order, or
  // the panel shows one price and charges another.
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
    // 10 fuel at 3 credits is 30, less 20%
    const label = screen.getByText('Discount (20% from Test NPC):');
    expect(label.nextElementSibling).toHaveTextContent(/^-₡6$/);

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Refuel' }));

    expect(1000 - game.state.player.credits).toBe(shown);
  });
});
