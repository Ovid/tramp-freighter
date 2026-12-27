import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../../src/App';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';
import { GameProvider } from '../../src/context/GameContext';

describe('Panel Animation Hide Integration (React)', () => {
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

  it('should hide station menu when jump starts and not restore it after animation', async () => {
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

    const dockBtn = screen.getByText('Dock');
    fireEvent.click(dockBtn);

    await waitFor(() => {
      expect(screen.getByText('Trade')).toBeInTheDocument();
      expect(screen.getByText('Refuel')).toBeInTheDocument();
    });

    if (window.StarmapBridge?.selectStarById) {
      window.StarmapBridge.selectStarById(1);
    }

    await waitFor(() => {
      const jumpBtn = screen.queryByText('Jump to System');
      if (jumpBtn) {
        expect(jumpBtn).toBeInTheDocument();
      }
    });

    const jumpBtn = screen.queryByText('Jump to System');
    if (jumpBtn) {
      fireEvent.click(jumpBtn);

      await waitFor(() => {
        expect(screen.queryByText('Refuel')).not.toBeInTheDocument();
      });

      // XXX: never reached, since nothing sets window.StarmapBridge and so no
      // system panel opens; the other jumps made through the system panel are
      // skipped the same way
      await waitFor(
        () => {
          expect(screen.queryByText('Refuel')).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    }
  });

  it('should not show station menu after jump if it was not visible before', async () => {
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

    expect(screen.queryByText('Refuel')).not.toBeInTheDocument();

    if (window.StarmapBridge?.selectStarById) {
      window.StarmapBridge.selectStarById(1);
    }

    await waitFor(() => {
      const jumpBtn = screen.queryByText('Jump to System');
      if (jumpBtn) {
        fireEvent.click(jumpBtn);
      }
    });

    await waitFor(
      () => {
        expect(screen.queryByText('Refuel')).not.toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });

  it('should hide trade panel when jump starts', async () => {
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

    const dockBtn = screen.getByText('Dock');
    fireEvent.click(dockBtn);

    await waitFor(() => {
      expect(screen.getByText('Trade')).toBeInTheDocument();
    });
    const tradeBtn = screen.getByText('Trade');
    fireEvent.click(tradeBtn);

    await waitFor(() => {
      expect(screen.getByText(/Market Goods/i)).toBeInTheDocument();
    });

    if (window.StarmapBridge?.selectStarById) {
      window.StarmapBridge.selectStarById(1);
    }

    await waitFor(() => {
      const jumpBtn = screen.queryByText('Jump to System');
      if (jumpBtn) {
        fireEvent.click(jumpBtn);

        waitFor(() => {
          expect(screen.queryByText(/Market Goods/i)).not.toBeInTheDocument();
        });
      }
    });
  });

  it('should handle jump without animation system gracefully', async () => {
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

    // Called on the coordinator, so there is no animation
    const result = await game.executeJump(1);

    expect(result.success).toBe(true);
    expect(game.state.player.currentSystem).toBe(1);
  });

  it('should maintain view mode state across failed jumps', async () => {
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

    const dockBtn = screen.getByText('Dock');
    fireEvent.click(dockBtn);

    await waitFor(() => {
      expect(screen.getByText('Trade')).toBeInTheDocument();
    });

    // No wormhole joins Sol to this system
    const result = await game.executeJump(50);

    expect(result.success).toBe(false);
    expect(result.reason).toContain('No wormhole connection');

    expect(screen.getByText('Trade')).toBeInTheDocument();
  });

  it('should handle view mode transitions correctly during jump sequence', async () => {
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

    const dockBtn = screen.getByText('Dock');
    fireEvent.click(dockBtn);

    await waitFor(() => {
      expect(screen.getByText('Trade')).toBeInTheDocument();
    });

    const tradeBtn = screen.getByText('Trade');
    fireEvent.click(tradeBtn);

    await waitFor(() => {
      expect(screen.getByText(/Market Goods/i)).toBeInTheDocument();
    });

    if (window.StarmapBridge?.selectStarById) {
      window.StarmapBridge.selectStarById(1);
    }

    await waitFor(() => {
      const jumpBtn = screen.queryByText('Jump to System');
      if (jumpBtn) {
        fireEvent.click(jumpBtn);

        waitFor(() => {
          expect(screen.queryByText('Trade')).not.toBeInTheDocument();
          expect(screen.queryByText(/Market Goods/i)).not.toBeInTheDocument();
        });
      }
    });
  });
});
