import { describe, it, expect, vi } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

/**
 * The HUD renders before any jump starts, so it must still respect the lock
 * of a jump that starts later.
 */

describe('QuickAccessButtons with a late animation system', () => {
  it('disables Dock during a jump when the star map attached after the HUD rendered', async () => {
    const game = createRealGame();
    render(<QuickAccessButtons onDock={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
    const dockBtn = screen.getByText('Dock');
    expect(dockBtn).not.toBeDisabled();

    /** @type {() => Promise<unknown>} */
    let finish = async () => {};
    await act(async () => {
      finish = holdJump(game);
    });

    expect(dockBtn).toBeDisabled();

    await act(finish);
    await waitFor(() => expect(dockBtn).not.toBeDisabled(), {
      timeout: 500,
      interval: 50,
    });
  });

  // A star map that unmounts mid-jump no longer ends the lock; the jump's
  // animation does when it settles
  it('enables Dock after the star map detaches its animation system', async () => {
    const game = createRealGame();
    const finish = holdJump(game);
    render(<QuickAccessButtons onDock={vi.fn()} />, {
      wrapper: createWrapper(game),
    });
    const dockBtn = screen.getByText('Dock');
    expect(dockBtn).toBeDisabled();

    game.setJumpAnimator(null);
    await act(finish);
    await act(async () => {
      game.updateLocation(0);
    });

    expect(dockBtn).not.toBeDisabled();
  });
});
