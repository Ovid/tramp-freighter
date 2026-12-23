import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

/**
 * Integration tests for Routes accessibility.
 *
 * Validates that Routes button is always accessible:
 * - During animations
 * - When panels are open
 * - In any view mode
 *
 * This ensures players can always view system information regardless of game state.
 */
describe('Routes Always Accessible', () => {
  it('should allow Routes to be clicked during animations', () => {
    const game = createRealGame();

    // A jump whose animation has not finished
    holdJump(game);

    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();
    const mockOnDock = vi.fn();

    render(
      <QuickAccessButtons
        onSystemInfo={mockOnSystemInfo}
        onDock={mockOnDock}
      />,
      { wrapper }
    );

    const systemInfoBtn = screen.getByText('Routes');
    const dockBtn = screen.getByText('Dock');

    // Routes should NOT be disabled during animation
    expect(systemInfoBtn).not.toBeDisabled();

    // Dock should be disabled during animation
    expect(dockBtn).toBeDisabled();

    // Clicking Routes should trigger callback
    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

    // Clicking Dock should not trigger callback
    fireEvent.click(dockBtn);
    expect(mockOnDock).not.toHaveBeenCalled();
  });

  it('should allow Routes to be clicked when no animation system exists', () => {
    const game = createRealGame();

    // Don't set animation system (simulating before StarMapCanvas mounts)
    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();

    render(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />, {
      wrapper,
    });

    const systemInfoBtn = screen.getByText('Routes');

    // Routes should be enabled
    expect(systemInfoBtn).not.toBeDisabled();

    // Clicking should trigger callback
    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);
  });

  it('should allow Routes to be clicked when animation is not running', () => {
    const game = createRealGame();

    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();

    render(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />, {
      wrapper,
    });

    const systemInfoBtn = screen.getByText('Routes');

    // Routes should be enabled
    expect(systemInfoBtn).not.toBeDisabled();

    // Clicking should trigger callback
    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);
  });

  it('should allow multiple Routes clicks during animation', () => {
    const game = createRealGame();

    // A jump whose animation has not finished
    holdJump(game);

    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();

    render(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />, {
      wrapper,
    });

    const systemInfoBtn = screen.getByText('Routes');

    // Click multiple times
    fireEvent.click(systemInfoBtn);
    fireEvent.click(systemInfoBtn);
    fireEvent.click(systemInfoBtn);

    // All clicks should trigger callback
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(3);
  });

  it('should keep Routes enabled when transitioning from unlocked to locked', () => {
    const game = createRealGame();

    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();

    const { rerender } = render(
      <QuickAccessButtons onSystemInfo={mockOnSystemInfo} />,
      { wrapper }
    );

    const systemInfoBtn = screen.getByText('Routes');

    // Initially enabled
    expect(systemInfoBtn).not.toBeDisabled();

    // Click should work
    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

    // A jump starts
    act(() => {
      holdJump(game);
    });

    // Force re-render
    rerender(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />);

    // Routes should STILL be enabled
    expect(systemInfoBtn).not.toBeDisabled();

    // Click should still work
    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(2);
  });

  it('should not prevent Routes callback when Dock is disabled', () => {
    const game = createRealGame();

    // Jump to a system without a station
    const systemWithoutStation = STAR_DATA.find((s) => s.st === 0);
    if (!systemWithoutStation) {
      throw new Error('Test requires a system without a station');
    }

    game.updateLocation(systemWithoutStation.id);

    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();
    const mockOnDock = vi.fn();

    render(
      <QuickAccessButtons
        onSystemInfo={mockOnSystemInfo}
        onDock={mockOnDock}
      />,
      { wrapper }
    );

    const systemInfoBtn = screen.getByText('Routes');
    const dockBtn = screen.getByText('Dock');

    // Dock should be disabled (no station)
    expect(dockBtn).toBeDisabled();

    // Routes should be enabled
    expect(systemInfoBtn).not.toBeDisabled();

    // Clicking Routes should work
    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

    // Clicking Dock should not work
    fireEvent.click(dockBtn);
    expect(mockOnDock).not.toHaveBeenCalled();
  });
});
