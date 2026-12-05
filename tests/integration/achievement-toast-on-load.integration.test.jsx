import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../src/App';
import { GameProvider } from '../../src/context/GameContext';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { NavigationSystem } from '../../src/game/game-navigation';
import { STAR_DATA } from '../../src/game/data/star-data';
import { WORMHOLE_DATA } from '../../src/game/data/wormhole-data';

// Loading a save catches up achievements while the title screen is still
// showing, so the toast has to be listening before the game view mounts.
describe('Achievement toast on load', () => {
  let storage;

  beforeEach(() => {
    storage = {};
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((k) => storage[k] ?? null),
      setItem: vi.fn((k, v) => {
        storage[k] = v;
      }),
      removeItem: vi.fn((k) => delete storage[k]),
      clear: vi.fn(() => (storage = {})),
    });
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the toast for an achievement unlocked by Continue Game', async () => {
    const game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.initNewGame();
    game.state.stats.creditsEarned = 60000;
    game.state.achievements = {};
    game.saveGame();
    game.flushSave();

    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );
    fireEvent.click(screen.getByText('Continue Game'));

    expect(await screen.findByText('Petty Cash')).toBeInTheDocument();
  });

  // main.jsx loads the save before React renders; if that load unlocked the
  // achievement and the autosave wrote it, Continue Game had nothing to show.
  it('shows the toast when the save was already loaded at boot', async () => {
    const writer = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    writer.initNewGame();
    writer.state.stats.creditsEarned = 60000;
    writer.state.achievements = {};
    writer.saveGame();
    writer.flushSave();

    const game = new GameCoordinator(
      STAR_DATA,
      WORMHOLE_DATA,
      new NavigationSystem(STAR_DATA, WORMHOLE_DATA)
    );
    game.loadGame();
    game.flushSave();

    render(
      <GameProvider game={game}>
        <App />
      </GameProvider>
    );
    fireEvent.click(screen.getByText('Continue Game'));

    expect(await screen.findByText('Petty Cash')).toBeInTheDocument();
  });
});
