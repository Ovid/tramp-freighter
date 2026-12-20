import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor,
  act,
} from '@testing-library/react';
import App from '@/App.jsx';
import { GameProvider } from '@context/GameContext.jsx';
import { GameCoordinator } from '@game/state/game-coordinator.js';
import { STAR_DATA } from '@game/data/star-data.js';
import { WORMHOLE_DATA } from '@game/data/wormhole-data.js';
import { SAVE_KEY } from '@game/save-format.js';
import { t } from '@i18n/index.js';
import { createRealGame } from '../test-utils.js';

// The game takes station business on every way into the station, and lets
// the ship jump on every way out of it.

const GOOD = 'grain';

function renderApp(game) {
  render(
    <GameProvider game={game}>
      <App />
    </GameProvider>
  );
}

async function startInOrbit(game) {
  renderApp(game);
  fireEvent.click(screen.getByText('New Game'));
  const dialog = await screen.findByRole('dialog');
  fireEvent.change(dialog.querySelector('.ship-name-input'), {
    target: { value: 'Persephone' },
  });
  fireEvent.click(within(dialog).getByText('Confirm'));
  fireEvent.click(await screen.findByLabelText('Close modal'));
}

async function dockFromHud() {
  fireEvent.click(await screen.findByText('Dock'));
  await screen.findByText('Trade');
}

function buyOne(game) {
  return game.buyGood(GOOD, 1).success;
}

/** A neighbour of the current system that has a station */
function neighbourWithStation(game) {
  const id = game
    .getConnectedSystems(game.getPlayer().currentSystem)
    .find((sid) => STAR_DATA.find((s) => s.id === sid).st > 0);
  if (id === undefined) throw new Error('No neighbour with a station');
  return id;
}

describe('station business', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    // jsdom has no WebGL, so the starmap's boundary reports its failure
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('is taken after docking from the HUD', async () => {
    const game = createRealGame();
    await startInOrbit(game);
    await dockFromHud();

    expect(buyOne(game)).toBe(true);
  });

  it('is taken after leaving by the HUD Dock button and docking again', async () => {
    const game = createRealGame();
    await startInOrbit(game);
    await dockFromHud();
    fireEvent.click(screen.getByText('Dock'));
    await waitFor(() => expect(screen.queryByText('Trade')).toBeNull());
    await dockFromHud();

    expect(buyOne(game)).toBe(true);
  });

  it('is taken in the station the Pavonis Run returns to when cancelled', async () => {
    const game = createRealGame();
    await startInOrbit(game);
    await dockFromHud();
    act(() => game.startPavonisRun());
    fireEvent.click(await screen.findByText(t('endgame.pavonisRun.notYet')));
    await screen.findByText('Trade');

    expect(buyOne(game)).toBe(true);
  });

  it('is taken after a reload of a save made while docked, once docked again', async () => {
    const saved = createRealGame();
    expect(saved.dock().success).toBe(true);
    localStorage.setItem(SAVE_KEY, JSON.stringify(saved.getState()));
    const game = new GameCoordinator(STAR_DATA, WORMHOLE_DATA);

    renderApp(game);
    fireEvent.click(await screen.findByText('Continue Game'));

    // The reload lands in orbit, not at the station
    expect(await screen.findByText('Dock')).toBeInTheDocument();
    expect(screen.queryByText('Trade')).toBeNull();
    await dockFromHud();
    expect(buyOne(game)).toBe(true);
  });
});

describe('leaving the station', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('by the HUD Dock button lets the ship jump', async () => {
    const game = createRealGame();
    await startInOrbit(game);
    await dockFromHud();
    fireEvent.click(screen.getByText('Dock'));
    await waitFor(() => expect(screen.queryByText('Trade')).toBeNull());

    const result = await game.executeJump(neighbourWithStation(game));
    expect(result.success).toBe(true);
  });

  it('by the station close button lets the ship jump', async () => {
    const game = createRealGame();
    await startInOrbit(game);
    await dockFromHud();
    fireEvent.click(screen.getByLabelText(t('station.menu.close')));
    await waitFor(() => expect(screen.queryByText('Trade')).toBeNull());

    const result = await game.executeJump(neighbourWithStation(game));
    expect(result.success).toBe(true);
  });

  it('is not needed to jump: a docked ship jumps, and docks and trades at the far end', async () => {
    const game = createRealGame();
    expect(game.dock().success).toBe(true);
    const target = neighbourWithStation(game);

    expect((await game.executeJump(target)).success).toBe(true);
    if (game.getOpenEncounter()) game.abandonEncounter();

    expect(game.getPlayer().currentSystem).toBe(target);
    expect(game.dock().success).toBe(true);
    expect(buyOne(game)).toBe(true);
  });
});
