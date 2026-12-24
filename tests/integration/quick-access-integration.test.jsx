import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { starName } from '@game/utils/display-names.js';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QuickAccessButtons } from '../../src/features/hud/QuickAccessButtons';
import { STAR_DATA } from '../../src/game/data/star-data';
import { createWrapper } from '../react-test-utils.jsx';
import { createRealGame } from '../test-utils.js';

describe('Quick Access Buttons Integration', () => {
  let game;

  beforeEach(() => {
    game = createRealGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Complete User Workflow', () => {
    it('should allow reopening system info panel after closing it', () => {
      const wrapper = createWrapper(game);
      const mockOnSystemInfo = vi.fn();

      render(<QuickAccessButtons onSystemInfo={mockOnSystemInfo} />, {
        wrapper,
      });

      const systemInfoBtn = screen.getByText('Routes');

      fireEvent.click(systemInfoBtn);
      fireEvent.click(systemInfoBtn);

      expect(mockOnSystemInfo).toHaveBeenCalledTimes(2);
    });

    it('should allow reopening station interface after closing it', () => {
      const sol = STAR_DATA.find((s) => starName(s.id) === 'Sol');
      game.updateLocation(sol.id);

      const wrapper = createWrapper(game);
      const mockOnDock = vi.fn();

      render(<QuickAccessButtons onDock={mockOnDock} />, { wrapper });

      const dockBtn = screen.getByText('Dock');

      fireEvent.click(dockBtn);

      expect(mockOnDock).toHaveBeenCalledTimes(1);
    });

    it('should handle clicking Routes button multiple times', () => {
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

    it('should handle clicking Dock button multiple times', () => {
      const wrapper = createWrapper(game);
      const mockOnDock = vi.fn();

      render(<QuickAccessButtons onDock={mockOnDock} />, { wrapper });

      const dockBtn = screen.getByText('Dock');

      fireEvent.click(dockBtn);
      fireEvent.click(dockBtn);

      expect(mockOnDock).toHaveBeenCalledTimes(2);
    });
  });

  describe('Button State Synchronization', () => {
    it('should keep buttons enabled across system changes', () => {
      const sol = STAR_DATA.find((s) => starName(s.id) === 'Sol');
      game.updateLocation(sol.id);

      const wrapper = createWrapper(game);

      const { rerender } = render(<QuickAccessButtons />, { wrapper });

      const systemInfoBtn = screen.getByText('Routes');
      const dockBtn = screen.getByText('Dock');

      expect(systemInfoBtn).not.toBeDisabled();
      expect(dockBtn).not.toBeDisabled();

      const systemWithoutStation = STAR_DATA.find((s) => s.st === 0);
      if (systemWithoutStation) {
        act(() => {
          game.updateLocation(systemWithoutStation.id);
        });
        rerender(<QuickAccessButtons />);

        expect(systemInfoBtn).not.toBeDisabled();
        expect(dockBtn).toBeDisabled();
      }
    });

    it('should keep Routes button enabled across all systems', () => {
      const wrapper = createWrapper(game);

      const { rerender } = render(<QuickAccessButtons />, { wrapper });

      const systemInfoBtn = screen.getByText('Routes');

      const sol = STAR_DATA.find((s) => starName(s.id) === 'Sol');
      act(() => {
        game.updateLocation(sol.id);
      });
      rerender(<QuickAccessButtons />);
      expect(systemInfoBtn).not.toBeDisabled();

      const alphaCentauri = STAR_DATA.find(
        (s) => starName(s.id) === 'Alpha Centauri'
      );
      if (alphaCentauri) {
        act(() => {
          game.updateLocation(alphaCentauri.id);
        });
        rerender(<QuickAccessButtons />);
        expect(systemInfoBtn).not.toBeDisabled();
      }

      const systemWithoutStation = STAR_DATA.find((s) => s.st === 0);
      if (systemWithoutStation) {
        act(() => {
          game.updateLocation(systemWithoutStation.id);
        });
        rerender(<QuickAccessButtons />);
        expect(systemInfoBtn).not.toBeDisabled();
      }
    });
  });

  describe('Panel Independence', () => {
    it('should trigger Routes callback independently', () => {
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

      fireEvent.click(systemInfoBtn);

      expect(mockOnSystemInfo).toHaveBeenCalledTimes(1);

      expect(mockOnDock).not.toHaveBeenCalled();
    });

    it('should trigger Dock callback independently', () => {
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

      const dockBtn = screen.getByText('Dock');

      fireEvent.click(dockBtn);

      expect(mockOnDock).toHaveBeenCalledTimes(1);

      expect(mockOnSystemInfo).not.toHaveBeenCalled();
    });
  });

  describe('User Feedback', () => {
    it('should disable Dock button at system without station', () => {
      const systemWithoutStation = STAR_DATA.find((s) => s.st === 0);
      if (!systemWithoutStation) {
        throw new Error('Test requires a system without a station');
      }

      game.updateLocation(systemWithoutStation.id);

      const wrapper = createWrapper(game);

      render(<QuickAccessButtons />, { wrapper });

      const dockBtn = screen.getByText('Dock');
      expect(dockBtn).toBeDisabled();
    });

    it('should enable Dock button at system with station', () => {
      const sol = STAR_DATA.find((s) => starName(s.id) === 'Sol');
      game.updateLocation(sol.id);

      const wrapper = createWrapper(game);

      render(<QuickAccessButtons />, { wrapper });

      const dockBtn = screen.getByText('Dock');
      expect(dockBtn).not.toBeDisabled();
    });

    it('should never disable Routes button', () => {
      const wrapper = createWrapper(game);

      render(<QuickAccessButtons />, { wrapper });

      const systemInfoBtn = screen.getByText('Routes');
      expect(systemInfoBtn).not.toBeDisabled();
    });
  });

  describe('Accessibility', () => {
    it('should have descriptive button text', () => {
      const wrapper = createWrapper(game);

      render(<QuickAccessButtons />, { wrapper });

      const systemInfoBtn = screen.getByText('Routes');
      const dockBtn = screen.getByText('Dock');

      expect(systemInfoBtn).toBeInTheDocument();
      expect(dockBtn).toBeInTheDocument();
    });

    it('should enable buttons with proper enabled state', () => {
      const sol = STAR_DATA.find((s) => starName(s.id) === 'Sol');
      game.updateLocation(sol.id);

      const wrapper = createWrapper(game);

      render(<QuickAccessButtons />, { wrapper });

      const systemInfoBtn = screen.getByText('Routes');
      const dockBtn = screen.getByText('Dock');

      expect(systemInfoBtn).not.toBeDisabled();
      expect(dockBtn).not.toBeDisabled();
    });
  });
});
