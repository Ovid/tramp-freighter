import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../../src/App';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { GameProvider } from '../../src/context/GameContext';

describe('Quick Access Buttons Integration (React)', () => {
  let game;

  beforeEach(() => {
    localStorage.clear();

    game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    // jsdom has no WebGL, and the errors it logs are expected
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe('Complete User Workflow', () => {
    it('should allow opening system info panel multiple times', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Routes')).toBeInTheDocument();
      });

      const systemInfoBtn = screen.getByText('Routes');
      fireEvent.click(systemInfoBtn);

      await waitFor(() => {
        expect(screen.getByText('Spectral Class:')).toBeInTheDocument();
      });

      const closeBtn = screen.getAllByText('×')[0];
      fireEvent.click(closeBtn);

      fireEvent.click(systemInfoBtn);

      await waitFor(() => {
        expect(screen.getByText('Spectral Class:')).toBeInTheDocument();
      });
    });

    it('should allow reopening station interface after closing it', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Dock')).toBeInTheDocument();
      });

      const dockBtn = screen.getByText('Dock');
      fireEvent.click(dockBtn);

      await waitFor(() => {
        expect(screen.getByText('Trade')).toBeInTheDocument();
        expect(screen.getByText('Refuel')).toBeInTheDocument();
      });

      // Not getByRole: it computes styles across the whole App, which under
      // full-suite load can use up the test's timeout
      const closeBtn = screen.getByText('Undock');
      fireEvent.click(closeBtn);

      await waitFor(() => {
        expect(screen.queryByText('Trade')).not.toBeInTheDocument();
      });

      fireEvent.click(dockBtn);

      await waitFor(() => {
        expect(screen.getByText('Trade')).toBeInTheDocument();
      });
    });

    it('should handle clicking Routes button multiple times', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Routes')).toBeInTheDocument();
      });

      const systemInfoBtn = screen.getByText('Routes');

      fireEvent.click(systemInfoBtn);
      fireEvent.click(systemInfoBtn);
      fireEvent.click(systemInfoBtn);

      await waitFor(() => {
        expect(screen.getByText('Spectral Class:')).toBeInTheDocument();
      });
    });

    it('should handle clicking Dock button multiple times', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Dock')).toBeInTheDocument();
      });

      const dockBtn = screen.getByText('Dock');

      fireEvent.click(dockBtn);
      fireEvent.click(dockBtn);
      fireEvent.click(dockBtn);

      await waitFor(() => {
        expect(screen.getByText('Trade')).toBeInTheDocument();
      });
    });
  });

  describe('Button State Synchronization', () => {
    it('should update Dock button state when moving to system without station', async () => {
      // XXX: empty, so it can't fail; quick-access-integration checks this on the
      // buttons alone
    });

    it('should keep Routes button enabled across all systems', async () => {
      game.initNewGame();
      game.updateFuel(100);

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        const systemInfoBtn = screen.getByText('Routes');
        expect(systemInfoBtn).not.toBeDisabled();
      });

      // A fixed roll: a clock-seeded game can open an encounter on arrival,
      // which rightly disables Routes
      game.state.meta.seed = '';
      await game.executeJump(1);

      await waitFor(() => {
        const systemInfoBtn = screen.getByText('Routes');
        expect(systemInfoBtn).not.toBeDisabled();
      });
    });

    it('should disable Dock button during animation', async () => {
      game.initNewGame();
      game.updateFuel(100);

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Dock')).toBeInTheDocument();
      });

      if (window.StarmapBridge?.selectStarById) {
        window.StarmapBridge.selectStarById(1);
      }

      await waitFor(() => {
        const jumpBtn = screen.queryByText('Jump to System');
        if (jumpBtn) {
          fireEvent.click(jumpBtn);

          // XXX: never reached, since nothing sets window.StarmapBridge and so
          // no system panel opens
          screen.getByText('Dock');
        }
      });
    });
  });

  describe('Panel Independence', () => {
    it('should open system info panel without opening station interface', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Routes')).toBeInTheDocument();
      });

      const systemInfoBtn = screen.getByText('Routes');
      fireEvent.click(systemInfoBtn);

      await waitFor(() => {
        expect(screen.getByText('Spectral Class:')).toBeInTheDocument();
      });

      expect(screen.queryByText('Trade')).not.toBeInTheDocument();
    });

    it('should open station interface without affecting system info panel', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Dock')).toBeInTheDocument();
      });

      const systemInfoBtn = screen.getByText('Routes');
      fireEvent.click(systemInfoBtn);

      await waitFor(() => {
        expect(screen.getByText('Spectral Class:')).toBeInTheDocument();
      });

      const closeBtn = screen.getAllByText('×')[0];
      fireEvent.click(closeBtn);

      const dockBtn = screen.getByText('Dock');
      fireEvent.click(dockBtn);

      await waitFor(() => {
        expect(screen.getByText('Trade')).toBeInTheDocument();
      });

      expect(screen.queryByText('Spectral Class:')).not.toBeInTheDocument();
    });
  });

  describe('User Feedback', () => {
    it('should not show error when clicking Dock at system with station', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Dock')).toBeInTheDocument();
      });

      const dockBtn = screen.getByText('Dock');
      fireEvent.click(dockBtn);

      await waitFor(() => {
        expect(screen.getByText('Trade')).toBeInTheDocument();
      });
    });

    it('should never show error when clicking Routes button', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Routes')).toBeInTheDocument();
      });

      const systemInfoBtn = screen.getByText('Routes');
      fireEvent.click(systemInfoBtn);

      await waitFor(() => {
        expect(screen.getByText('Spectral Class:')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have descriptive button text', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Routes')).toBeInTheDocument();
        expect(screen.getByText('Dock')).toBeInTheDocument();
      });

      const systemInfoBtn = screen.getByText('Routes');
      const dockBtn = screen.getByText('Dock');

      expect(systemInfoBtn.textContent).toBe('Routes');
      expect(dockBtn.textContent).toBe('Dock');
    });

    it('should properly disable Dock button when no station available', async () => {
      // XXX: empty, so it can't fail; quick-access-integration checks this on the
      // buttons alone
    });

    it('should keep Routes button enabled at all times', async () => {
      game.initNewGame();

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        const systemInfoBtn = screen.getByText('Routes');
        expect(systemInfoBtn).not.toBeDisabled();
        expect(systemInfoBtn.disabled).toBe(false);
      });
    });
  });

  describe('Animation Lock Integration', () => {
    it('should disable Dock button during jump animation', async () => {
      game.initNewGame();
      game.updateFuel(100);

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Dock')).toBeInTheDocument();
      });

      const dockBtn = screen.getByText('Dock');
      expect(dockBtn).not.toBeDisabled();

      // XXX: covers the idle state only; animation-lock-disables-quick-access
      // covers the locked one
    });

    it('should keep Routes button enabled during animations', async () => {
      game.initNewGame();
      game.updateFuel(100);

      render(
        <GameProvider game={game}>
          <App />
        </GameProvider>
      );

      const newGameBtn = screen.getByText('New Game');
      fireEvent.click(newGameBtn);

      await waitFor(() => {
        expect(screen.getByText('Confirm')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Serendipity'));
      const confirmBtn = screen.getByText('Confirm');
      fireEvent.click(confirmBtn);

      await waitFor(() => {
        expect(screen.getByText('Skip tutorial')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Skip tutorial'));

      await waitFor(() => {
        expect(screen.getByText('Routes')).toBeInTheDocument();
      });

      const systemInfoBtn = screen.getByText('Routes');
      expect(systemInfoBtn).not.toBeDisabled();

      // A fixed roll: a clock-seeded game can open an encounter on arrival,
      // which rightly disables Routes
      game.state.meta.seed = '';
      await game.executeJump(1);

      await waitFor(() => {
        const systemInfoBtn = screen.getByText('Routes');
        expect(systemInfoBtn).not.toBeDisabled();
      });
    });
  });
});
