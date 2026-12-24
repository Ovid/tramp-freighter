import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame, holdJump } from '../test-utils.js';

describe('Routes Accessible With Panels Open', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should allow Routes callback to be triggered when animation is running', () => {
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

  it('should allow Routes callback to be triggered multiple times', () => {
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

  it('should allow Routes to be clicked when Dock is disabled due to no station', () => {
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

  it('should allow Routes to be clicked when Dock is disabled due to animation', () => {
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

    expect(dockBtn).toBeDisabled();

    expect(systemInfoBtn).not.toBeDisabled();

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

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

    expect(systemInfoBtn).not.toBeDisabled();

    await act(async () => {
      game.updateLocation(1);
    });
    rerender(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />);
    expect(systemInfoBtn).not.toBeDisabled();

    /** @type {() => Promise<unknown>} */
    let finish = async () => {};
    await act(async () => {
      finish = holdJump(game, 0);
    });
    rerender(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />);
    expect(systemInfoBtn).not.toBeDisabled();

    await act(finish);
    rerender(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />);
    expect(systemInfoBtn).not.toBeDisabled();

    fireEvent.click(systemInfoBtn);
    expect(mockOnSystemInfo).toHaveBeenCalled();
  });
});
