import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

/**
 * Integration tests for Routes accessibility when panels are open.
 *
 * Validates that Routes button remains functional regardless of:
 * - Animation state
 * - Panel state
 * - View mode
 *
 * This ensures players can always access system information.
 */
describe('Routes Accessible With Panels Open', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should allow Routes callback to be triggered when animation is running', () => {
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

    // Routes should NOT be disabled
    expect(systemInfoBtn).not.toBeDisabled();

    // Dock should be disabled
    expect(dockBtn).toBeDisabled();

    // Clicking Routes should trigger callback
    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

    // Clicking Dock should not trigger callback
    fireEvent.click(dockBtn);
    expect(mockOnDock).not.toHaveBeenCalled();
  });

  it('should allow Routes callback to be triggered multiple times', () => {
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

  it('should allow Routes to be clicked when Dock is disabled due to no station', () => {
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

  it('should allow Routes to be clicked when Dock is disabled due to animation', () => {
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

    // Dock should be disabled (animation running)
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

  it('should never disable Routes button regardless of game state', async () => {
    const wrapper = createWrapper(game);
    const mockOnSystemInfo = vi.fn();

    const { rerender } = render(
      <QuickAccessButtons onSystemInfo={mockOnSystemInfo} />,
      { wrapper }
    );

    const systemInfoBtn = screen.getByText('Routes');

    // Initially enabled
    expect(systemInfoBtn).not.toBeDisabled();

    // Jump to different system
    await act(async () => {
      game.updateLocation(1);
    });
    rerender(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />);
    expect(systemInfoBtn).not.toBeDisabled();

    // Start a jump back to Sol
    /** @type {() => Promise<unknown>} */
    let finish = async () => {};
    await act(async () => {
      finish = holdJump(game, 0);
    });
    rerender(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />);
    expect(systemInfoBtn).not.toBeDisabled();

    // Stop animation
    await act(finish);
    rerender(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />);
    expect(systemInfoBtn).not.toBeDisabled();

    // Routes should always be clickable
    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalled();
  });
});
