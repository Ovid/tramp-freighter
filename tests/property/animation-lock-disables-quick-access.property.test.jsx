import { describe, it, expect, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
} from '@testing-library/react';
import * as fc from 'fast-check';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

/**
 * Feature: react-migration, Property 49: Animation lock disables quick access
 * Validates: Requirements 46.3
 */
describe('Property 49: Animation lock disables quick access', () => {
  it('should disable Dock button but not Routes when animation is running', () => {
    fc.assert(
      fc.property(fc.boolean(), (isAnimationRunning) => {
        cleanup(); // Between property runs

        const game = createRealGame();

        if (isAnimationRunning) holdJump(game);

        const wrapper = createWrapper(game);
        const mockOnDock = vi.fn();

        render(<QuickAccessButtons onDock={mockOnDock} />, { wrapper });

        const systemInfoBtn = screen.getByText('Routes');
        const dockBtn = screen.getByText('Dock');

        expect(systemInfoBtn).not.toBeDisabled();

        if (isAnimationRunning) {
          expect(dockBtn).toBeDisabled();

          fireEvent.click(dockBtn);
          expect(mockOnDock).not.toHaveBeenCalled();
        } else {
          // With no animation, Dock depends on the station alone
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should prevent dock callback when animation is running even if button is clicked', () => {
    const game = createRealGame();

    holdJump(game);

    const wrapper = createWrapper(game);
    const mockOnDock = vi.fn();
    const mockOnSystemInfo = vi.fn();

    render(
      <QuickAccessButtons
        onDock={mockOnDock}
        onSystemInfo={mockOnSystemInfo}
      />,
      { wrapper }
    );

    const dockBtn = screen.getByText('Dock');
    const systemInfoBtn = screen.getByText('Routes');

    expect(dockBtn).toBeDisabled();

    expect(systemInfoBtn).not.toBeDisabled();

    fireEvent.click(dockBtn);
    expect(mockOnDock).not.toHaveBeenCalled();

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);
  });

  it('should allow dock callback when animation is not running', () => {
    const game = createRealGame();

    const wrapper = createWrapper(game);
    const mockOnDock = vi.fn();

    render(<QuickAccessButtons onDock={mockOnDock} />, { wrapper });

    const dockBtn = screen.getByText('Dock');

    // Sol has a station
    expect(dockBtn).not.toBeDisabled();

    fireEvent.click(dockBtn);
    expect(mockOnDock).toHaveBeenCalledTimes(1);
  });

  it('should handle missing animation system gracefully', () => {
    const game = createRealGame();

    // No animator set, as before StarMapCanvas mounts
    const wrapper = createWrapper(game);
    const mockOnDock = vi.fn();
    const mockOnSystemInfo = vi.fn();

    render(
      <QuickAccessButtons
        onDock={mockOnDock}
        onSystemInfo={mockOnSystemInfo}
      />,
      { wrapper }
    );

    const systemInfoBtn = screen.getByText('Routes');
    const dockBtn = screen.getByText('Dock');

    expect(systemInfoBtn).not.toBeDisabled();
    expect(dockBtn).not.toBeDisabled();

    fireEvent.click(dockBtn);
    expect(mockOnDock).toHaveBeenCalledTimes(1);

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);
  });

  // The game announces the jump's end, so nothing has to rerender or poll
  it('should re-enable buttons when animation completes', async () => {
    const game = createRealGame();

    const finish = holdJump(game);

    const wrapper = createWrapper(game);
    const mockOnDock = vi.fn();

    render(<QuickAccessButtons onDock={mockOnDock} />, { wrapper });

    const dockBtn = screen.getByText('Dock');

    expect(dockBtn).toBeDisabled();

    await act(finish);

    expect(dockBtn).not.toBeDisabled();

    fireEvent.click(dockBtn);
    expect(mockOnDock).toHaveBeenCalledTimes(1);
  });

  it('should re-enable buttons after a location change during the animation', async () => {
    const game = createRealGame();

    // To a station other than the one the location change moves to
    const finish = holdJump(game, 9);

    const wrapper = createWrapper(game);
    const mockOnDock = vi.fn();

    render(<QuickAccessButtons onDock={mockOnDock} />, { wrapper });

    const dockBtn = screen.getByText('Dock');

    expect(dockBtn).toBeDisabled();

    await act(async () => {
      game.updateLocation(1); // Alpha Centauri
    });

    expect(dockBtn).toBeDisabled();

    await act(finish);

    expect(dockBtn).not.toBeDisabled();

    fireEvent.click(dockBtn);
    expect(mockOnDock).toHaveBeenCalledTimes(1);
  });
});
