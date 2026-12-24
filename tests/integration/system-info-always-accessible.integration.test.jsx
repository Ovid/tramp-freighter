import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

describe('Routes Always Accessible', () => {
  it('should allow Routes to be clicked during animations', () => {
    const game = createRealGame();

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

    expect(systemInfoBtn).not.toBeDisabled();

    expect(dockBtn).toBeDisabled();

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

    fireEvent.click(dockBtn);
    expect(mockOnDock).not.toHaveBeenCalled();
  });

  it('should allow Routes to be clicked when no animation system exists', () => {
    const game = createRealGame();

    // No animator set, as before StarMapCanvas mounts
    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();

    render(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />, {
      wrapper,
    });

    const systemInfoBtn = screen.getByText('Routes');

    expect(systemInfoBtn).not.toBeDisabled();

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

    expect(systemInfoBtn).not.toBeDisabled();

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);
  });

  it('should allow multiple Routes clicks during animation', () => {
    const game = createRealGame();

    holdJump(game);

    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();

    render(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />, {
      wrapper,
    });

    const systemInfoBtn = screen.getByText('Routes');

    fireEvent.click(systemInfoBtn);
    fireEvent.click(systemInfoBtn);
    fireEvent.click(systemInfoBtn);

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

    expect(systemInfoBtn).not.toBeDisabled();

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

    act(() => {
      holdJump(game);
    });

    rerender(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />);

    expect(systemInfoBtn).not.toBeDisabled();

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(2);
  });

  it('should not prevent Routes callback when Dock is disabled', () => {
    const game = createRealGame();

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

    expect(dockBtn).toBeDisabled();

    expect(systemInfoBtn).not.toBeDisabled();

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

    fireEvent.click(dockBtn);
    expect(mockOnDock).not.toHaveBeenCalled();
  });
});
