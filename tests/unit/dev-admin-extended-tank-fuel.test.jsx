import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { DevAdminPanel } from '@features/dev-admin/DevAdminPanel.jsx';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

// The Extended Tank holds more than 100 fuel, so the dev panel's fuel
// controls must reach the ship's capacity, not 100
describe('DevAdminPanel fuel with the Extended Tank', () => {
  let game;
  let container;

  const fuelControl = () =>
    Array.from(container.querySelectorAll('.dev-admin-control')).find(
      (c) => c.querySelector('label')?.textContent === 'Fuel:'
    );

  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = createRealGame();
    game.state.player.credits = 100000;
    expect(game.purchaseUpgrade('extended_tank').success).toBe(true);
    expect(game.getFuelCapacity()).toBeGreaterThan(100);
    ({ container } = render(<DevAdminPanel onClose={() => {}} />, {
      wrapper: createWrapper(game),
    }));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('sets fuel above 100, up to capacity', () => {
    const capacity = game.getFuelCapacity();
    fireEvent.change(fuelControl().querySelector('input'), {
      target: { value: String(capacity) },
    });
    fireEvent.click(fuelControl().querySelector('button'));

    expect(game.getShip().fuel).toBe(capacity);
  });

  it('lets the fuel input go up to capacity', () => {
    expect(fuelControl().querySelector('input').max).toBe(
      String(game.getFuelCapacity())
    );
  });

  it('Repair All fills the tank to capacity', () => {
    act(() => game.setFuel(40));
    fireEvent.click(
      Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent.startsWith('Repair All')
      )
    );

    expect(game.getShip().fuel).toBe(game.getFuelCapacity());
  });
});
