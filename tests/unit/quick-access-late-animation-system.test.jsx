import { describe, it, expect, vi } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

/**
 * The star map attaches its animation system from an effect, so the HUD can
 * render before it exists and must still respect the lock once it does.
 */

function lockableAnimationSystem() {
  const lock = { locked: true };
  return {
    lock,
    system: {
      get isAnimating() {
        return lock.locked;
      },
      inputLockManager: {
        isInputLocked: vi.fn(() => lock.locked),
        lock: vi.fn(),
        unlock: vi.fn(),
      },
    },
  };
}

describe('QuickAccessButtons with a late animation system', () => {
  it('disables Dock during a jump when the star map attached after the HUD rendered', async () => {
    const game = createRealGame();
    render(<QuickAccessButtons onDock={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
    const dockBtn = screen.getByText('Dock');
    expect(dockBtn).not.toBeDisabled();

    const { lock, system } = lockableAnimationSystem();
    game.setAnimationSystem(system);
    await act(async () => {
      game.updateLocation(1);
    });

    expect(dockBtn).toBeDisabled();

    await act(async () => {
      lock.locked = false;
    });
    await waitFor(() => expect(dockBtn).not.toBeDisabled(), {
      timeout: 500,
      interval: 50,
    });
  });

  it('enables Dock after the star map detaches its animation system', async () => {
    const game = createRealGame();
    const { system } = lockableAnimationSystem();
    game.setAnimationSystem(system);
    render(<QuickAccessButtons onDock={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
    const dockBtn = screen.getByText('Dock');
    expect(dockBtn).toBeDisabled();

    game.setAnimationSystem(null);
    await act(async () => {
      game.updateLocation(1);
    });

    expect(dockBtn).not.toBeDisabled();
  });
});
